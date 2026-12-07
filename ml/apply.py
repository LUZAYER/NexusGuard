"""Apply Kaggle/trained ML artifacts to NexusGuard metrics, ModelVersion table, and live scorer.

Usage after extracting `nexusguard_ml_artifacts.zip` into `ml/artifacts/`:
    .venv/bin/python -m ml.apply
    .venv/bin/python -m ml.apply --rescore-db   # Also updates `risk_scores` for labeled dataset txns
"""
from __future__ import annotations

import argparse
import json
import pickle
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from sqlalchemy import text

from backend.database.session import session_scope
from backend.services.ml_scoring import get_registry
from data.generator.geo import LOCATIONS
from ml.config import ARTIFACT_DIR, REPO_ROOT, default_config
from ml.features.engineering import PopulationStats, compute_features


def sync_metrics_and_registry() -> None:
    registry = get_registry()
    loaded_paths = registry.reload()
    print("Loaded active ML artifacts:", loaded_paths)

    src_metrics = ARTIFACT_DIR / "model_metrics.json"
    dst_metrics = REPO_ROOT / "eval" / "out" / "model_metrics.json"
    if src_metrics.exists():
        dst_metrics.parent.mkdir(parents=True, exist_ok=True)
        payload = json.loads(src_metrics.read_text(encoding="utf-8"))
        dst_metrics.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        print(f"Synced metrics to {dst_metrics}")

    models_meta = registry.list_governance_models()
    with session_scope() as db:
        db.execute(text("UPDATE model_versions SET is_active = false"))
        for m in models_meta:
            name_map = {
                "transaction_risk": "transaction_risk_model",
                "anomaly_detection": "behavior_anomaly_model",
                "walletguard": "walletguard_ato_model",
                "network_graph": "network_risk_engine",
            }
            db_name = name_map[m["id"]]
            db.execute(
                text(
                    """
                    INSERT INTO model_versions (id, name, version, feature_version, algorithm, trained_at, metrics, params, artifact_path, benchmark_label, is_active)
                    VALUES (gen_random_uuid(), :name, :version, :fv, :algo, NOW(), CAST(:metrics AS jsonb), '{}'::jsonb, :artifact, :bench, true)
                    ON CONFLICT (name, version) DO UPDATE SET
                        algorithm = EXCLUDED.algorithm,
                        trained_at = NOW(),
                        metrics = EXCLUDED.metrics,
                        artifact_path = EXCLUDED.artifact_path,
                        benchmark_label = EXCLUDED.benchmark_label,
                        is_active = true
                    """
                ),
                {
                    "name": db_name,
                    "version": m["version"],
                    "fv": m["feature_version"],
                    "algo": m["algorithm"][:64],
                    "metrics": json.dumps(m["metrics"]),
                    "artifact": m.get("artifact_path"),
                    "bench": m.get("benchmark", "Synthetic benchmark")[:64],
                },
            )
    print("Synchronized PostgreSQL model_versions table.")


def rescore_database_sample() -> None:
    pkl_path = REPO_ROOT / "data" / "samples" / "dataset_full_20261007.pkl"
    if not pkl_path.exists():
        print(f"Dataset pickle not found at {pkl_path}; skipping DB rescore.")
        return

    registry = get_registry()
    with pkl_path.open("rb") as f:
        ds = pickle.load(f)

    tx = ds.transactions.copy()
    sessions = ds.sessions.set_index("idx")
    devices = ds.devices.set_index("code")
    wallet_types = ds.wallets.set_index("code")["wallet_type"]

    tx["txn_id"] = tx["code"]
    tx["ts"] = tx["occurred_at"]
    tx["session_id"] = tx["session_idx"]
    tx["session_started_at"] = tx["session_idx"].map(sessions["started_at"])
    tx["session_failed"] = tx["session_idx"].map(sessions["failed_attempts"]).fillna(0)
    tx["device_first_seen"] = tx["device"].map(devices["first_seen_at"])
    tx["recipient_type"] = tx["recipient_wallet"].map(wallet_types).fillna("customer")

    coords = {c: (la, lo) for c, _, _, la, lo, _ in LOCATIONS}
    cfg = default_config()
    pop = PopulationStats.from_amounts(tx["amount"])
    feats = compute_features(tx, coords, cfg, pop=pop)

    assert registry.txn_model and registry.anom_model and registry.wg_model
    p_txn = registry.txn_model.predict(feats)["score"].to_numpy()
    p_beh = registry.anom_model.predict(feats)["score"].to_numpy()
    p_ato = registry.wg_model.predict(feats)["score"].to_numpy()
    p_net = registry.net_model.predict(feats)["score"].to_numpy()

    from ml.aggregation import aggregate_risk_scores

    rows = []
    for i, code in enumerate(tx["code"].tolist()):
        agg = aggregate_risk_scores(
            {
                "transaction_risk": float(p_txn[i]),
                "behavior_risk": float(p_beh[i]),
                "ato_risk": float(p_ato[i]),
                "network_risk": float(p_net[i]),
            },
            config=cfg,
        )
        rows.append((
            code,
            float(p_txn[i]),
            float(p_beh[i]),
            float(p_ato[i]),
            float(p_net[i]),
            float(agg["overall_risk"]),
            str(agg["risk_level"]),
            float(agg["confidence"]),
            str(agg.get("primary_signal") or "transaction_risk"),
        ))

    with session_scope() as db:
        raw = db.connection().connection.driver_connection
        with raw.cursor() as cur:
            cur.execute(
                """
                CREATE TEMP TABLE tmp_rescore (
                    code TEXT PRIMARY KEY,
                    txn_r DOUBLE PRECISION,
                    beh_r DOUBLE PRECISION,
                    ato_r DOUBLE PRECISION,
                    net_r DOUBLE PRECISION,
                    ovr_r DOUBLE PRECISION,
                    lvl TEXT,
                    conf DOUBLE PRECISION,
                    sig TEXT
                ) ON COMMIT DROP
                """
            )
            with cur.copy("COPY tmp_rescore FROM STDIN") as cp:
                for r in rows:
                    cp.write_row(r)
            cur.execute(
                """
                UPDATE risk_scores rs
                SET transaction_risk = tmp.txn_r,
                    behavior_risk = tmp.beh_r,
                    ato_risk = tmp.ato_r,
                    network_risk = tmp.net_r,
                    overall_risk = tmp.ovr_r,
                    risk_level = tmp.lvl,
                    confidence = tmp.conf,
                    primary_signal = tmp.sig,
                    scored_at = NOW()
                FROM transactions t
                JOIN tmp_rescore tmp ON tmp.code = t.code
                WHERE rs.transaction_id = t.id AND t.code <> 'TXN-982173'
                """
            )
            print(f"Rescored {cur.rowcount:,} risk_scores rows in PostgreSQL using trained ML models.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rescore-db", action="store_true", help="Batch-rescore dataset rows in PostgreSQL")
    args = parser.parse_args()
    sync_metrics_and_registry()
    if args.rescore_db:
        rescore_database_sample()


if __name__ == "__main__":
    main()
