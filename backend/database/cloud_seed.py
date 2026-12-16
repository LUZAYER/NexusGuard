"""Compact, deterministic cloud database auto-seeder for fresh deployments.

Populates all domain tables with realistic Bangladeshi MFS forensic telemetry
whenever the database starts with an empty `transactions` table (e.g. fresh
Render PostgreSQL provisioning). Strictly a no-op if any transaction exists so
local 21.5M+ datasets and persistent deployments are never altered.
"""
from __future__ import annotations

import hashlib
import json
import logging
import random
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path
from typing import Any

from sqlalchemy import func, insert, select, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from backend.models import (
    AIReport,
    Alert,
    AuditLog,
    Case,
    CaseNote,
    Customer,
    CustomerBehaviorProfile,
    Device,
    Evidence,
    InvestigationReport,
    Location,
    Merchant,
    ModelPrediction,
    ModelVersion,
    NetworkEdge,
    NetworkNode,
    RiskScore,
    RiskSignal,
    Session as AuthSession,
    SystemConfig,
    SystemEvent,
    Transaction,
    User,
    Wallet,
    alert_transactions,
)
from ml.config import ARTIFACT_DIR, default_config

log = logging.getLogger("nexusguard.cloud_seed")

BD_LOCATIONS: list[tuple[str, str, str, float, float]] = [
    ("LOC-DHK", "Dhaka", "Dhaka", 23.8103, 90.4125),
    ("LOC-CTG", "Chattogram", "Chattogram", 22.3569, 91.7832),
    ("LOC-SYL", "Sylhet", "Sylhet", 24.8949, 91.8687),
    ("LOC-GZP", "Gazipur", "Dhaka", 24.0023, 90.4264),
    ("LOC-NRG", "Narayanganj", "Dhaka", 23.6238, 90.5000),
    ("LOC-RAJ", "Rajshahi", "Rajshahi", 24.3745, 88.6042),
    ("LOC-KHL", "Khulna", "Khulna", 22.8456, 89.5403),
    ("LOC-BAR", "Barishal", "Barishal", 22.7010, 90.3535),
    ("LOC-RNG", "Rangpur", "Rangpur", 25.7439, 89.2752),
    ("LOC-MYM", "Mymensingh", "Mymensingh", 24.7471, 90.4203),
    ("LOC-CML", "Cumilla", "Chattogram", 23.4607, 91.1809),
    ("LOC-CXB", "Cox's Bazar", "Chattogram", 21.4272, 92.0058),
    ("LOC-BOG", "Bogura", "Rajshahi", 24.8465, 89.3773),
    ("LOC-JSR", "Jashore", "Khulna", 23.1664, 89.2081),
    ("LOC-DNJ", "Dinajpur", "Rangpur", 25.6217, 88.6354),
    ("LOC-TNG", "Tangail", "Dhaka", 24.2513, 89.9167),
]

FIRST_NAMES = [
    "Rafiq", "Sadia", "Tariqul", "Nusrat", "Imran", "Farhana", "Mehedi", "Tasnim",
    "Arif", "Jannat", "Mahmud", "Sabina", "Tanvir", "Nadia", "Shakil", "Mim",
    "Kamrul", "Rupa", "Ashraful", "Sumaiya", "Jahangir", "Tania", "Nayeem", "Samira",
    "Faisal", "Maliha", "Rakib", "Sharmin", "Sohel", "Lamia",
]
LAST_NAMES = [
    "Ahmed", "Rahman", "Islam", "Hossain", "Karim", "Sarker", "Talukder", "Chowdhury",
    "Uddin", "Begum", "Akter", "Khan", "Mia", "Haque", "Mahmud", "Bhuiyan",
]
PERSONAS = [
    "salaried_professional", "university_student", "small_merchant",
    "freelancer", "remittance_recipient", "gig_worker",
]
MERCHANT_CATS = ["agent_point", "grocery", "utility", "ecommerce", "pharmacy", "telecom"]
DEVICE_MODELS = [
    ("Android", "Samsung Galaxy A54"),
    ("Android", "Xiaomi Redmi Note 13"),
    ("Android", "Realme C55"),
    ("Android", "Vivo Y27"),
    ("Android", "OPPO A78"),
    ("iOS", "iPhone 14"),
    ("iOS", "iPhone 13"),
]
TXN_TYPES = ["WALLET_TRANSFER", "CASH_OUT", "MERCHANT_PAYMENT", "BILL_PAYMENT", "CASH_IN"]


def _det_uuid(key: str) -> uuid.UUID:
    return uuid.uuid5(uuid.NAMESPACE_URL, f"nexusguard-cloud:{key}")


def _batch_insert(db: Session, model: Any, rows: list[dict[str, Any]], chunk_size: int = 500) -> None:
    if not rows:
        return
    table = model.__table__ if hasattr(model, "__table__") else model
    for idx in range(0, len(rows), chunk_size):
        db.execute(insert(table), rows[idx : idx + chunk_size])


def _load_metrics_json() -> dict[str, Any]:
    metrics_path = Path(ARTIFACT_DIR) / "model_metrics.json"
    if metrics_path.exists():
        try:
            return json.loads(metrics_path.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {
        "transaction_risk": {"roc_auc": 0.99812, "pr_auc": 0.98083, "accuracy": 0.99626, "precision": 0.98862, "recall": 0.91109, "f1": 0.94827},
        "walletguard": {"roc_auc": 0.99997, "pr_auc": 0.99776, "accuracy": 0.99868, "precision": 0.98834, "recall": 0.91622, "f1": 0.95091},
        "anomaly_detection": {"roc_auc": 0.85806, "pr_auc": 0.65446, "precision_at_k": 0.5656, "recall_at_k": 0.6009, "contamination": 0.03},
    }


def _seed_entities(db: Session, rng: random.Random, now: datetime) -> dict[str, Any]:
    """Seed locations, customers, wallets, merchants, devices, profiles, and sessions."""
    loc_rows: list[dict[str, Any]] = []
    loc_by_code: dict[str, dict[str, Any]] = {}
    for code, name, div, lat, lon in BD_LOCATIONS:
        row = {"id": _det_uuid(code), "code": code, "name": name, "division": div, "latitude": lat, "longitude": lon}
        loc_rows.append(row)
        loc_by_code[code] = row
    _batch_insert(db, Location, loc_rows)

    hero_customers = [
        ("CUST-1024", "Rafiq Ahmed", "salaried_professional", "verified", "LOC-DHK"),
        ("CUST-7090", "Imran Sarker", "mule_operator", "basic", "LOC-SYL"),
        ("CUST-3120", "Tariqul Islam", "small_merchant", "verified", "LOC-DHK"),
        ("CUST-10492", "Arif Hossain", "freelancer", "verified", "LOC-CTG"),
        ("CUST-2048", "Shakil Mahmud", "gig_worker", "basic", "LOC-GZP"),
    ]
    cust_rows: list[dict[str, Any]] = []
    cust_by_code: dict[str, dict[str, Any]] = {}

    for code, name, persona, kyc, loc_code in hero_customers:
        row = {
            "id": _det_uuid(code),
            "code": code,
            "display_name": name,
            "persona": persona,
            "kyc_level": kyc,
            "home_location_id": loc_by_code[loc_code]["id"],
            "opened_at": now - timedelta(days=rng.randint(180, 900)),
            "is_synthetic": True,
        }
        cust_rows.append(row)
        cust_by_code[code] = row

    for idx in range(1, 236):
        code = f"CUST-{1100 + idx}"
        name = f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_NAMES)}"
        loc_row = rng.choice(loc_rows)
        row = {
            "id": _det_uuid(code),
            "code": code,
            "display_name": name,
            "persona": rng.choice(PERSONAS),
            "kyc_level": rng.choices(["verified", "enhanced", "basic"], weights=[60, 20, 20])[0],
            "home_location_id": loc_row["id"],
            "opened_at": now - timedelta(days=rng.randint(30, 800)),
            "is_synthetic": True,
        }
        cust_rows.append(row)
        cust_by_code[code] = row
    _batch_insert(db, Customer, cust_rows)

    hero_wallets = [
        ("WAL-8831", "CUST-1024", "customer", "under_review"),
        ("WAL-5512", "CUST-7090", "mule", "flagged"),
        ("WAL-5E10", "CUST-3120", "mule", "flagged"),
        ("WAL-5E11", "CUST-10492", "mule", "flagged"),
        ("WAL-2048", "CUST-2048", "mule", "under_review"),
        ("01912-882104", "CUST-7090", "mule", "flagged"),
        ("01711-982173", "CUST-1024", "customer", "active"),
    ]
    wallet_rows: list[dict[str, Any]] = []
    wallet_by_code: dict[str, dict[str, Any]] = {}

    for w_code, c_code, w_type, w_status in hero_wallets:
        row = {
            "id": _det_uuid(f"wal:{w_code}"),
            "code": w_code,
            "customer_id": cust_by_code[c_code]["id"],
            "wallet_type": w_type,
            "status": w_status,
            "opened_at": now - timedelta(days=rng.randint(60, 600)),
        }
        wallet_rows.append(row)
        wallet_by_code[w_code] = row

    cust_primary_wallet: dict[uuid.UUID, dict[str, Any]] = {
        cust_by_code["CUST-1024"]["id"]: wallet_by_code["WAL-8831"],
        cust_by_code["CUST-7090"]["id"]: wallet_by_code["WAL-5512"],
        cust_by_code["CUST-3120"]["id"]: wallet_by_code["WAL-5E10"],
        cust_by_code["CUST-10492"]["id"]: wallet_by_code["WAL-5E11"],
        cust_by_code["CUST-2048"]["id"]: wallet_by_code["WAL-2048"],
    }

    for idx, c in enumerate(cust_rows[len(hero_customers) :], start=1):
        w_code = f"WAL-{3000 + idx}"
        row = {
            "id": _det_uuid(f"wal:{w_code}"),
            "code": w_code,
            "customer_id": c["id"],
            "wallet_type": "customer",
            "status": "active",
            "opened_at": c["opened_at"],
        }
        wallet_rows.append(row)
        wallet_by_code[w_code] = row
        cust_primary_wallet[c["id"]] = row

    merchant_wallets: list[dict[str, Any]] = []
    merchant_rows: list[dict[str, Any]] = []
    for idx in range(1, 41):
        owner = cust_rows[(idx * 5) % len(cust_rows)]
        is_agent = idx <= 16
        w_code = f"AGT-{1000 + idx}" if is_agent else f"MCH-W-{idx:02d}"
        w_row = {
            "id": _det_uuid(f"wal:{w_code}"),
            "code": w_code,
            "customer_id": owner["id"],
            "wallet_type": "agent" if is_agent else "merchant",
            "status": "active",
            "opened_at": now - timedelta(days=rng.randint(120, 720)),
        }
        wallet_rows.append(w_row)
        wallet_by_code[w_code] = w_row
        merchant_wallets.append(w_row)
        cat = "agent_point" if is_agent else rng.choice(MERCHANT_CATS[1:])
        loc_name = BD_LOCATIONS[idx % len(BD_LOCATIONS)][1]
        m_name = f"{loc_name} CashOut Point #{idx}" if is_agent else f"{loc_name} {cat.title()} Mart #{idx}"
        merchant_rows.append({
            "id": _det_uuid(f"mer:{idx}"),
            "code": f"MER-{idx:04d}",
            "name": m_name,
            "category": cat,
            "wallet_id": w_row["id"],
        })

    for idx in range(1, 39):
        owner = cust_rows[(idx * 3) % len(cust_rows)]
        w_code = f"WAL-M{400 + idx}"
        w_row = {
            "id": _det_uuid(f"wal:{w_code}"),
            "code": w_code,
            "customer_id": owner["id"],
            "wallet_type": "mule" if idx <= 10 else "customer",
            "status": "under_review" if idx <= 10 else "active",
            "opened_at": now - timedelta(days=rng.randint(5, 90)),
        }
        wallet_rows.append(w_row)
        wallet_by_code[w_code] = w_row

    _batch_insert(db, Wallet, wallet_rows)
    _batch_insert(db, Merchant, merchant_rows)

    hero_devices = [
        ("DEV-8821", "Android", "Xiaomi Redmi Note 12 (Spoofed Build)"),
        ("DEV-88A1", "Android", "Samsung Galaxy S23"),
        ("DEV-5E10", "Android", "Samsung Galaxy A14 Cluster Node"),
        ("DEV-C7D2", "Android", "Realme C55 Shared Emulator"),
        ("DEV-5E11", "Android", "Vivo Y27 Mule Handset"),
    ]
    dev_rows: list[dict[str, Any]] = []
    dev_by_code: dict[str, dict[str, Any]] = {}
    for code, platform, label in hero_devices:
        row = {
            "id": _det_uuid(f"dev:{code}"),
            "code": code,
            "platform": platform,
            "model_label": label,
            "first_seen_at": now - timedelta(days=2 if code == "DEV-8821" else 180),
        }
        dev_rows.append(row)
        dev_by_code[code] = row

    for idx in range(1, 246):
        code = f"DEV-{4000 + idx}"
        plat, model = rng.choice(DEVICE_MODELS)
        row = {
            "id": _det_uuid(f"dev:{code}"),
            "code": code,
            "platform": plat,
            "model_label": model,
            "first_seen_at": now - timedelta(days=rng.randint(15, 500)),
        }
        dev_rows.append(row)
        dev_by_code[code] = row
    _batch_insert(db, Device, dev_rows)

    cust_primary_device: dict[uuid.UUID, dict[str, Any]] = {}
    profile_rows: list[dict[str, Any]] = []
    loc_name_by_id = {r["id"]: r["name"] for r in loc_rows}
    normal_wallets = [w for w in wallet_rows if w["wallet_type"] == "customer"]

    for idx, cust in enumerate(cust_rows):
        if cust["code"] == "CUST-1024":
            p_dev = dev_by_code["DEV-88A1"]
            med_amt = 1240.0
            norm_hours = ["09:00 - 21:00"]
            risk_tier = "critical"
        else:
            p_dev = dev_rows[len(hero_devices) + (idx % 245)]
            med_amt = round(rng.uniform(750.0, 4800.0), 0)
            norm_hours = ["08:00 - 22:00"]
            risk_tier = "high" if cust["code"] in {"CUST-7090", "CUST-3120", "CUST-10492", "CUST-2048"} else "low"

        cust_primary_device[cust["id"]] = p_dev
        known_recips = [rng.choice(normal_wallets)["code"] for _ in range(3)]
        profile_rows.append({
            "id": _det_uuid(f"prof:{cust['code']}"),
            "customer_id": cust["id"],
            "profile": {
                "normal_transaction_amount": {"median": med_amt, "p95": round(med_amt * 3.1, 2)},
                "normal_transaction_hours": norm_hours,
                "known_devices": [p_dev["code"]],
                "known_recipients": known_recips,
                "typical_locations": [loc_name_by_id[cust["home_location_id"]]],
                "risk_tier": risk_tier,
            },
            "behavioral_confidence": 0.94 if cust["code"] == "CUST-1024" else round(rng.uniform(0.76, 0.96), 2),
            "transaction_count": rng.randint(25, 240),
            "as_of": now,
            "computed_at": now,
        })
    _batch_insert(db, CustomerBehaviorProfile, profile_rows)

    session_rows: list[dict[str, Any]] = []
    for idx in range(600):
        cust = cust_rows[idx % len(cust_rows)]
        wal = cust_primary_wallet[cust["id"]]
        is_ato_probe = idx < 18
        dev = dev_by_code["DEV-8821"] if idx == 0 else (rng.choice([dev_by_code["DEV-8821"], dev_by_code["DEV-5E10"], dev_by_code["DEV-C7D2"]]) if is_ato_probe else cust_primary_device[cust["id"]])
        loc_id = loc_by_code["LOC-SYL"]["id"] if idx == 0 else (rng.choice(loc_rows)["id"] if is_ato_probe else cust["home_location_id"])
        session_rows.append({
            "id": _det_uuid(f"sess:{idx}"),
            "customer_id": cust["id"],
            "wallet_id": wal["id"],
            "device_id": dev["id"],
            "location_id": loc_id,
            "started_at": now - timedelta(hours=rng.randint(0, 70), minutes=rng.randint(0, 59)),
            "duration_seconds": rng.randint(14, 45) if is_ato_probe else rng.randint(90, 900),
            "auth_method": "pin" if (is_ato_probe or idx % 3 == 0) else "biometric",
            "failed_attempts": rng.randint(3, 5) if is_ato_probe else (1 if idx % 19 == 0 else 0),
        })
    _batch_insert(db, AuthSession, session_rows)

    return {
        "loc_rows": loc_rows,
        "loc_by_code": loc_by_code,
        "cust_rows": cust_rows,
        "cust_by_code": cust_by_code,
        "wallet_rows": wallet_rows,
        "wallet_by_code": wallet_by_code,
        "merchant_rows": merchant_rows,
        "merchant_wallets": merchant_wallets,
        "dev_rows": dev_rows,
        "dev_by_code": dev_by_code,
        "cust_primary_wallet": cust_primary_wallet,
        "cust_primary_device": cust_primary_device,
        "session_rows": session_rows,
    }


def _build_evidence_items(
    txn_id: uuid.UUID,
    ev_seq: int,
    amt: Decimal,
    risk_level: str,
    primary_signal: str,
    dev_code: str,
    loc_name: str,
    now_ts: datetime,
    is_hero: bool = False,
) -> tuple[list[dict[str, Any]], int]:
    """Generate ranked forensic evidence rows for high/critical transactions."""
    if is_hero:
        specs = [
            ("ato_new_device_location_jump", "walletguard", "critical", "ml_shap", dev_code, "DEV-88A1", f"Unseen handset {dev_code} logged in from {loc_name} after 3 failed PIN attempts.", 0.96, {"shap": 0.42}),
            ("amount_deviation", "behavioral", "high", "behavior_engine", f"৳{float(amt):,.0f}", "৳1,240", "Transfer amount is 15.1x higher than Rafiq Ahmed's 90-day median.", 0.93, {"ratio": 15.1}),
            ("mule_fan_in_funnel", "network", "critical", "graph_engine", "14-hop ring", "1-hop peer", "Recipient wallet WAL-5512 exhibits high inbound concentration across mule cluster.", 0.91, {"cluster_size": 12}),
            ("nocturnal_velocity_burst", "transaction_risk", "high", "lightgbm", "02:13 BST", "09:00-21:00", "Initiated outside normal operating window within 19s of credential entry.", 0.89, {"session_age_s": 19}),
        ]
    else:
        specs = [
            (primary_signal, "transaction_risk", risk_level, "lightgbm", f"৳{float(amt):,.0f}", "৳1,850", f"Automated LightGBM scoring flagged {primary_signal.replace('_', ' ')} anomaly in {loc_name}.", 0.91 if risk_level == "critical" else 0.83, {"shap": 0.34}),
            ("device_velocity_check", "walletguard", "high" if risk_level == "critical" else "moderate", "walletguard", dev_code, "Known baseline", f"Device {dev_code} exhibited elevated session velocity and cross-wallet activity.", 0.85, {"velocity_10m": 4}),
        ]
    items: list[dict[str, Any]] = []
    for rank, (sig, cat, sev, src, val, base, expl, conf, details) in enumerate(specs, start=1):
        ev_seq += 1
        items.append({
            "id": _det_uuid(f"ev:{ev_seq}"),
            "code": f"EV-{ev_seq:07d}",
            "transaction_id": txn_id,
            "signal": sig,
            "category": cat,
            "severity": sev,
            "source": src,
            "value": val,
            "baseline": base,
            "explanation": expl,
            "confidence": conf,
            "rank": rank,
            "details": details,
            "created_at": now_ts,
        })
    return items, ev_seq


def _seed_transactions_and_risk(db: Session, rng: random.Random, now: datetime, ent: dict[str, Any]) -> dict[str, Any]:
    """Seed hero + bulk synthetic transactions, risk scores, signals, and evidence."""
    cust_by_code = ent["cust_by_code"]
    wallet_by_code = ent["wallet_by_code"]
    dev_by_code = ent["dev_by_code"]
    loc_by_code = ent["loc_by_code"]
    loc_name_by_id = {r["id"]: r["name"] for r in ent["loc_rows"]}
    mer_by_wallet = {m["wallet_id"]: m["id"] for m in ent["merchant_rows"]}
    normal_wallets = [w for w in ent["wallet_rows"] if w["wallet_type"] == "customer"]

    txn_rows: list[dict[str, Any]] = []
    rs_rows: list[dict[str, Any]] = []
    sig_rows: list[dict[str, Any]] = []
    ev_rows: list[dict[str, Any]] = []
    ev_seq = 0

    hero_specs = [
        ("TXN-982173", "CUST-1024", "WAL-8831", "WAL-5512", "DEV-8821", "LOC-SYL", Decimal("18700.00"), "WALLET_TRANSFER", "flagged", now - timedelta(minutes=18), 91.2, 89.4, 96.1, 92.5, 94.3, "critical", "ato_new_device_location_jump"),
        ("TXN-1011109", "CUST-3120", "WAL-5E10", "AGT-1001", "DEV-5E10", "LOC-DHK", Decimal("42500.00"), "CASH_OUT", "blocked", now - timedelta(minutes=42), 90.4, 84.0, 88.2, 93.0, 91.8, "critical", "mule_fan_in"),
        ("TXN-1011093", "CUST-10492", "WAL-5E11", "WAL-5512", "DEV-C7D2", "LOC-CTG", Decimal("28900.00"), "WALLET_TRANSFER", "flagged", now - timedelta(hours=1, minutes=15), 86.5, 82.1, 89.0, 88.6, 88.4, "critical", "device_shared_wallets"),
        ("TXN-1009853", "CUST-2048", "WAL-2048", "AGT-1002", "DEV-5E11", "LOC-GZP", Decimal("19400.00"), "CASH_OUT", "flagged", now - timedelta(hours=2, minutes=10), 80.1, 78.4, 81.2, 84.0, 82.6, "critical", "rapid_evacuation_hop"),
        ("TXN-1011100", "CUST-7090", "WAL-5512", "WAL-5E11", "DEV-5E10", "LOC-SYL", Decimal("31200.00"), "WALLET_TRANSFER", "flagged", now - timedelta(hours=3, minutes=5), 76.4, 71.0, 74.5, 85.2, 79.2, "high", "circular_structuring"),
        ("TXN-1010657", "CUST-1024", "WAL-8831", "01912-882104", "DEV-8821", "LOC-DHK", Decimal("9600.00"), "WALLET_TRANSFER", "flagged", now - timedelta(hours=4, minutes=22), 71.0, 68.5, 79.4, 70.2, 74.5, "high", "pin_failure_burst"),
    ]

    hero_txn_by_code: dict[str, dict[str, Any]] = {}
    for code, c_code, w_code, rw_code, d_code, l_code, amt, ttype, st, ts, tx_r, beh_r, ato_r, net_r, ov_r, r_lvl, sig in hero_specs:
        tid = _det_uuid(f"txn:{code}")
        rec_w = wallet_by_code[rw_code]
        t_row = {
            "id": tid,
            "code": code,
            "occurred_at": ts,
            "customer_id": cust_by_code[c_code]["id"],
            "wallet_id": wallet_by_code[w_code]["id"],
            "recipient_wallet_id": rec_w["id"],
            "merchant_id": mer_by_wallet.get(rec_w["id"]),
            "device_id": dev_by_code[d_code]["id"],
            "location_id": loc_by_code[l_code]["id"],
            "session_id": ent["session_rows"][0]["id"],
            "amount": amt,
            "currency": "BDT",
            "txn_type": ttype,
            "status": st,
            "ground_truth": {"is_fraud": True, "is_synthetic": True, "scenario": sig},
        }
        txn_rows.append(t_row)
        hero_txn_by_code[code] = t_row
        rs_rows.append({
            "id": _det_uuid(f"rs:{code}"),
            "transaction_id": tid,
            "transaction_risk": tx_r,
            "behavior_risk": beh_r,
            "ato_risk": ato_r,
            "network_risk": net_r,
            "overall_risk": ov_r,
            "risk_level": r_lvl,
            "confidence": 0.96,
            "primary_signal": sig,
            "engines_available": ["transaction_risk", "anomaly_detection", "walletguard", "network"],
            "config_version": "v2.4.0",
            "feature_version": "v3.1",
            "scored_at": ts + timedelta(seconds=1),
        })
        ev_items, ev_seq = _build_evidence_items(
            tid, ev_seq, amt, r_lvl, sig, d_code, loc_by_code[l_code]["name"], ts, is_hero=(code == "TXN-982173")
        )
        ev_rows.extend(ev_items)
        sig_rows.append({
            "id": _det_uuid(f"sig:{code}:1"),
            "transaction_id": tid,
            "signal": sig,
            "category": "walletguard" if "ato" in sig or "device" in sig or "pin" in sig else "transaction_risk",
            "severity": r_lvl,
            "source": "lightgbm_v2",
            "points": round(ov_r * 0.45, 1),
            "created_at": ts,
        })

    # Seed dense syndicate & normal transactions across last 48h (total ~2,406 txns)
    mule_wals = [wallet_by_code["WAL-5512"], wallet_by_code["WAL-5E10"], wallet_by_code["WAL-5E11"], wallet_by_code["WAL-2048"]]
    risk_sigs = [
        "amount_deviation", "velocity_10m", "ato_new_device", "mule_fan_in",
        "device_shared_wallets", "nocturnal_transfer", "rapid_cashout",
    ]
    for idx in range(1, 2401):
        code = f"TXN-{1012000 + idx}"
        cust = ent["cust_rows"][idx % len(ent["cust_rows"])]
        src_wal = ent["cust_primary_wallet"][cust["id"]]
        ts = now - timedelta(minutes=int((idx / 2400.0) * 48 * 60))

        # First 40 funnel into hero mule hub/rings so ego graphs are rich
        if idx <= 24:
            rec_wal = mule_wals[idx % len(mule_wals)]
            ttype = "WALLET_TRANSFER"
            bucket = "critical" if idx % 3 == 0 else "high"
        elif idx <= 55:
            rec_wal = rng.choice(ent["merchant_wallets"])
            ttype = "CASH_OUT"
            bucket = rng.choices(["low", "moderate", "high", "critical"], weights=[60, 20, 12, 8])[0]
        else:
            ttype = rng.choices(TXN_TYPES, weights=[34, 24, 20, 12, 10])[0]
            rec_wal = rng.choice(ent["merchant_wallets"]) if ttype in ("CASH_OUT", "MERCHANT_PAYMENT", "BILL_PAYMENT") else rng.choice(normal_wallets)
            if rec_wal["id"] == src_wal["id"]:
                rec_wal = wallet_by_code["WAL-5512"] if idx % 20 == 0 else normal_wallets[(idx + 7) % len(normal_wallets)]
            bucket = rng.choices(["low", "moderate", "high", "critical"], weights=[83, 11, 4, 2])[0]

        if bucket == "critical":
            ov_r = round(rng.uniform(76.0, 96.5), 1)
            amt = Decimal(str(round(rng.uniform(12000.0, 48000.0), 2)))
            st = "blocked" if idx % 2 == 0 else "flagged"
            dev = rng.choice([dev_by_code["DEV-8821"], dev_by_code["DEV-5E10"], dev_by_code["DEV-C7D2"]])
        elif bucket == "high":
            ov_r = round(rng.uniform(52.0, 74.9), 1)
            amt = Decimal(str(round(rng.uniform(6500.0, 24000.0), 2)))
            st = "flagged"
            dev = ent["cust_primary_device"][cust["id"]]
        elif bucket == "moderate":
            ov_r = round(rng.uniform(25.0, 49.5), 1)
            amt = Decimal(str(round(rng.uniform(2000.0, 9500.0), 2)))
            st = "completed"
            dev = ent["cust_primary_device"][cust["id"]]
        else:
            ov_r = round(rng.uniform(3.0, 23.5), 1)
            amt = Decimal(str(round(rng.uniform(150.0, 4500.0), 2)))
            st = "completed"
            dev = ent["cust_primary_device"][cust["id"]]

        tid = _det_uuid(f"txn:{code}")
        loc_id = cust["home_location_id"] if bucket == "low" else rng.choice(ent["loc_rows"])["id"]
        sig = rng.choice(risk_sigs) if bucket in ("high", "critical") else "baseline_normal"
        txn_rows.append({
            "id": tid,
            "code": code,
            "occurred_at": ts,
            "customer_id": cust["id"],
            "wallet_id": src_wal["id"],
            "recipient_wallet_id": rec_wal["id"],
            "merchant_id": mer_by_wallet.get(rec_wal["id"]),
            "device_id": dev["id"],
            "location_id": loc_id,
            "session_id": ent["session_rows"][idx % len(ent["session_rows"])]["id"],
            "amount": amt,
            "currency": "BDT",
            "txn_type": ttype,
            "status": st,
            "ground_truth": {"is_fraud": bucket == "critical", "is_synthetic": True},
        })
        rs_rows.append({
            "id": _det_uuid(f"rs:{code}"),
            "transaction_id": tid,
            "transaction_risk": round(min(99.0, ov_r * rng.uniform(0.92, 1.06)), 1),
            "behavior_risk": round(min(99.0, ov_r * rng.uniform(0.85, 1.05)), 1),
            "ato_risk": round(min(99.0, ov_r * rng.uniform(0.80, 1.08)), 1),
            "network_risk": round(min(99.0, ov_r * rng.uniform(0.75, 1.10)), 1),
            "overall_risk": ov_r,
            "risk_level": bucket,
            "confidence": round(rng.uniform(0.82, 0.98), 2),
            "primary_signal": sig,
            "engines_available": ["transaction_risk", "anomaly_detection", "walletguard", "network"],
            "config_version": "v2.4.0",
            "feature_version": "v3.1",
            "scored_at": ts + timedelta(seconds=1),
        })
        if bucket in ("high", "critical"):
            ev_items, ev_seq = _build_evidence_items(
                tid, ev_seq, amt, bucket, sig, dev["code"], loc_name_by_id[loc_id], ts
            )
            ev_rows.extend(ev_items)
            sig_rows.append({
                "id": _det_uuid(f"sig:{code}"),
                "transaction_id": tid,
                "signal": sig,
                "category": "walletguard" if "device" in sig or "ato" in sig else "transaction_risk",
                "severity": bucket,
                "source": "lightgbm_v2",
                "points": round(ov_r * 0.4, 1),
                "created_at": ts,
            })

    _batch_insert(db, Transaction, txn_rows)
    _batch_insert(db, RiskScore, rs_rows)
    _batch_insert(db, RiskSignal, sig_rows)
    _batch_insert(db, Evidence, ev_rows)

    return {
        "txn_rows": txn_rows,
        "rs_rows": rs_rows,
        "hero_txn_by_code": hero_txn_by_code,
        "ev_seq": ev_seq,
    }


def _seed_workflows_and_network(
    db: Session,
    rng: random.Random,
    now: datetime,
    ent: dict[str, Any],
    tx_data: dict[str, Any],
    users: list[User],
) -> dict[str, int]:
    """Seed alerts, cases, notes, reports, and deduplicated graph topology."""
    user_ids = [u.id for u in users]
    lead_uid = user_ids[0] if user_ids else None
    rs_by_txn = {r["transaction_id"]: r for r in tx_data["rs_rows"]}
    high_txns = [t for t in tx_data["txn_rows"] if rs_by_txn[t["id"]]["overall_risk"] >= 50.0][:160]

    alert_rows: list[dict[str, Any]] = []
    alert_txn_links: list[dict[str, Any]] = []
    for idx, t in enumerate(high_txns, start=1):
        rs = rs_by_txn[t["id"]]
        is_wg = idx % 2 == 1 or t["code"] in ("TXN-982173", "TXN-1010657")
        a_id = _det_uuid(f"alt:{idx}")
        st = "new" if idx <= 6 else rng.choice(["new", "in_review", "escalated", "resolved"])
        sig = rs["primary_signal"] or "behavior_risk"
        alert_rows.append({
            "id": a_id,
            "code": f"ALT-{idx:07d}",
            "alert_type": "walletguard" if is_wg else "transaction_risk",
            "transaction_id": t["id"],
            "customer_id": t["customer_id"],
            "wallet_id": t["wallet_id"],
            "risk_score": rs["overall_risk"],
            "risk_level": rs["risk_level"],
            "status": st,
            "title": f"{'WalletGuard ATO' if is_wg else 'Risk Engine'}: {sig.replace('_', ' ').title()} ({t['code']})",
            "summary": f"Automated multi-engine telemetry flagged {t['code']} (৳{float(t['amount']):,.0f} BDT) with composite risk {rs['overall_risk']}/100.",
            "primary_signal": sig,
            "event_count": rng.randint(2, 6),
            "first_event_at": t["occurred_at"] - timedelta(minutes=12),
            "last_event_at": t["occurred_at"],
            "assigned_to_id": user_ids[idx % len(user_ids)] if user_ids else None,
            "dismissal_reason": None,
            "created_at": t["occurred_at"],
            "updated_at": t["occurred_at"] + timedelta(minutes=5),
        })
        alert_txn_links.append({"alert_id": a_id, "transaction_id": t["id"]})

    _batch_insert(db, Alert, alert_rows)
    _batch_insert(db, alert_transactions, alert_txn_links)

    case_rows: list[dict[str, Any]] = []
    note_rows: list[dict[str, Any]] = []
    ai_rows: list[dict[str, Any]] = []
    rep_rows: list[dict[str, Any]] = []
    case_txns = high_txns[:36]

    for idx, t in enumerate(case_txns, start=1):
        rs = rs_by_txn[t["id"]]
        c_id = _det_uuid(f"case:{idx}")
        a_id = alert_rows[idx - 1]["id"]
        c_code = f"CASE-{idx:05d}"
        st = "open" if idx <= 8 else rng.choice(["open", "in_review", "escalated", "closed"])
        prio = "urgent" if rs["overall_risk"] >= 85 else ("high" if rs["overall_risk"] >= 65 else "medium")
        owner_id = user_ids[idx % len(user_ids)] if user_ids else None
        case_rows.append({
            "id": c_id,
            "code": c_code,
            "title": f"Forensic Review {t['code']} — {rs['primary_signal'].replace('_', ' ').title()}",
            "priority": prio,
            "risk_score": rs["overall_risk"],
            "status": st,
            "customer_id": t["customer_id"],
            "wallet_id": t["wallet_id"],
            "transaction_id": t["id"],
            "alert_id": a_id,
            "assigned_to_id": owner_id,
            "created_by_id": lead_uid,
            "resolution": "sar_filed" if st == "closed" else None,
            "resolution_note": "Escalated under BFIU Circular 26 STR workflow." if st == "closed" else None,
            "created_at": t["occurred_at"] + timedelta(minutes=2),
            "updated_at": t["occurred_at"] + timedelta(minutes=20),
            "resolved_at": (t["occurred_at"] + timedelta(hours=2)) if st == "closed" else None,
        })
        if lead_uid:
            note_rows.append({
                "id": _det_uuid(f"note:{idx}:1"),
                "case_id": c_id,
                "alert_id": a_id,
                "author_id": owner_id or lead_uid,
                "body": f"Initial triage verified SHAP feature attribution and graph cluster links for {t['code']}.",
                "created_at": t["occurred_at"] + timedelta(minutes=8),
            })
            note_rows.append({
                "id": _det_uuid(f"note:{idx}:2"),
                "case_id": c_id,
                "alert_id": None,
                "author_id": lead_uid,
                "body": "Maker-Checker audit trail prepared; awaiting compliance officer sign-off prior to wallet freeze.",
                "created_at": t["occurred_at"] + timedelta(minutes=18),
            })
        if idx <= 18:
            rep_rows.append({
                "id": _det_uuid(f"rep:{idx}"),
                "code": f"REP-{idx:05d}",
                "case_id": c_id,
                "payload": {
                    "case_code": c_code,
                    "transaction_code": t["code"],
                    "risk_score": rs["overall_risk"],
                    "recommendation": "HOLD_AND_REVIEW" if rs["overall_risk"] >= 80 else "MONITOR",
                    "sha256_digest": hashlib.sha256(f"{c_code}:{t['code']}".encode()).hexdigest(),
                },
                "generated_by_id": lead_uid,
                "created_at": t["occurred_at"] + timedelta(minutes=25),
            })
        if idx <= 12:
            ctx_hash = hashlib.sha256(f"ai:{t['code']}:{rs['overall_risk']}".encode()).hexdigest()
            ai_rows.append({
                "id": _det_uuid(f"air:{idx}"),
                "transaction_id": t["id"],
                "case_id": c_id,
                "status": "completed",
                "model_name": "qwen2.5:14b-forensic",
                "content": {
                    "summary": f"Multi-engine evidence indicates coordinated high-risk activity on {t['code']} (score {rs['overall_risk']}/100).",
                    "key_findings": [
                        f"Primary trigger: {rs['primary_signal']} backed by LightGBM + TreeSHAP telemetry.",
                        "Behavioral deviation compared against 90-day customer baseline.",
                        "Graph neighborhood checked against known mule collector hubs.",
                    ],
                    "recommended_action": "Require compliance officer Maker-Checker authorization before freezing downstream mule wallets.",
                    "confidence": rs["confidence"],
                },
                "evidence_codes": [f"EV-{idx:07d}"],
                "guardrail_findings": [],
                "context_hash": ctx_hash,
                "latency_ms": 1420 + idx * 35,
                "failure_reason": None,
                "generated_by_id": lead_uid,
                "created_at": t["occurred_at"] + timedelta(minutes=12),
            })

    _batch_insert(db, Case, case_rows)
    _batch_insert(db, CaseNote, note_rows)
    _batch_insert(db, InvestigationReport, rep_rows)
    _batch_insert(db, AIReport, ai_rows)

    # Deduplicated network topology nodes & edges
    node_map: dict[tuple[str, str], dict[str, Any]] = {}
    for w_code in ["WAL-5512", "WAL-8831", "WAL-5E10", "WAL-5E11", "WAL-2048", "01912-882104", "01711-982173"]:
        w = ent["wallet_by_code"][w_code]
        node_map[(w_code, "wallet")] = {
            "id": w["id"],
            "code": w_code,
            "node_type": "wallet",
            "label": f"Wallet {w_code}",
            "risk_score": 92.5 if w_code in ("WAL-5512", "WAL-8831") else 78.0,
            "metrics": {"role": "hero_node", "cluster": "SYL-MULE-01"},
            "computed_at": now,
        }
    for w in ent["wallet_rows"][7:62]:
        node_map[(w["code"], "wallet")] = {
            "id": w["id"],
            "code": w["code"],
            "node_type": "wallet",
            "label": f"Wallet {w['code']}",
            "risk_score": 68.0 if w["wallet_type"] == "mule" else 18.0,
            "metrics": {"wallet_type": w["wallet_type"]},
            "computed_at": now,
        }
    for d_code in ["DEV-8821", "DEV-5E10", "DEV-C7D2", "DEV-5E11", "DEV-88A1"]:
        d = ent["dev_by_code"][d_code]
        node_map[(d_code, "device")] = {
            "id": d["id"],
            "code": d_code,
            "node_type": "device",
            "label": f"Device {d_code}",
            "risk_score": 98.0 if d_code == "DEV-8821" else 74.0,
            "metrics": {"platform": d["platform"]},
            "computed_at": now,
        }
    for c_code in ["CUST-1024", "CUST-7090", "CUST-3120", "CUST-10492", "CUST-2048"]:
        c = ent["cust_by_code"][c_code]
        node_map[(c_code, "customer")] = {
            "id": c["id"],
            "code": c_code,
            "node_type": "customer",
            "label": c["display_name"],
            "risk_score": 94.3 if c_code == "CUST-1024" else 84.0,
            "metrics": {"persona": c["persona"]},
            "computed_at": now,
        }
    _batch_insert(db, NetworkNode, list(node_map.values()))

    node_ids = {n["id"] for n in node_map.values()}
    edge_map: dict[tuple[uuid.UUID, uuid.UUID, str], dict[str, Any]] = {}
    for t in tx_data["txn_rows"]:
        if t["wallet_id"] in node_ids and t["recipient_wallet_id"] in node_ids and t["wallet_id"] != t["recipient_wallet_id"]:
            key = (t["wallet_id"], t["recipient_wallet_id"], "transferred_to")
            if key not in edge_map:
                edge_map[key] = {
                    "id": _det_uuid(f"edge:{key[0]}:{key[1]}"),
                    "source_id": key[0],
                    "target_id": key[1],
                    "edge_type": "transferred_to",
                    "weight": 1,
                    "amount_total": float(t["amount"]),
                    "first_seen_at": t["occurred_at"],
                    "last_seen_at": t["occurred_at"],
                }
            else:
                edge_map[key]["weight"] += 1
                edge_map[key]["amount_total"] += float(t["amount"])
                edge_map[key]["last_seen_at"] = max(edge_map[key]["last_seen_at"], t["occurred_at"])
        if len(edge_map) >= 150:
            break

    for c_code, w_code in [("CUST-1024", "WAL-8831"), ("CUST-7090", "WAL-5512"), ("CUST-3120", "WAL-5E10"), ("CUST-10492", "WAL-5E11"), ("CUST-2048", "WAL-2048")]:
        cid = ent["cust_by_code"][c_code]["id"]
        wid = ent["wallet_by_code"][w_code]["id"]
        edge_map[(cid, wid, "owns_wallet")] = {
            "id": _det_uuid(f"edge:owns:{c_code}:{w_code}"),
            "source_id": cid,
            "target_id": wid,
            "edge_type": "owns_wallet",
            "weight": 1,
            "amount_total": 0.0,
            "first_seen_at": now - timedelta(days=30),
            "last_seen_at": now,
        }
    _batch_insert(db, NetworkEdge, list(edge_map.values()))

    return {
        "alerts": len(alert_rows),
        "cases": len(case_rows),
        "reports": len(rep_rows),
    }


def _seed_models_and_system(
    db: Session,
    now: datetime,
    tx_data: dict[str, Any],
    users: list[User],
) -> None:
    """Seed model versions, predictions, system config/events, and audit trail."""
    metrics_json = _load_metrics_json()
    mv_specs = [
        ("transaction_risk", "v2.4.0-kaggle", "v3.1", "LightGBM + HistGB + ExtraTrees", metrics_json.get("transaction_risk", {}), {"threshold": 0.53}, "ml/artifacts/transaction_risk", "Temporal Holdout Test (25% future transactions)"),
        ("walletguard", "v2.4.0-kaggle", "v3.1", "LightGBM ATO Classifier", metrics_json.get("walletguard", {}), {"threshold": 0.66}, "ml/artifacts/walletguard", "ATO + Device Sharing Temporal Holdout"),
        ("anomaly_detection", "v2.4.0-kaggle", "v3.1", "IsolationForest", metrics_json.get("anomaly_detection", {}), {"contamination": 0.03}, "ml/artifacts/anomaly_detection", "Unsupervised Clean-Baseline Temporal Holdout"),
        ("ensemble_fusion", "v2.4.0", "v3.1", "Calibrated Multi-Engine Blender", {"roc_auc": 0.9985, "precision": 0.991}, {"weights": {"tx": 0.35, "ato": 0.30, "anom": 0.15, "net": 0.20}}, None, "Combined Operational Risk Calibration"),
    ]
    mv_rows: list[dict[str, Any]] = []
    for name, ver, fver, algo, met, par, apath, blabel in mv_specs:
        mv_rows.append({
            "id": _det_uuid(f"mv:{name}"),
            "name": name,
            "version": ver,
            "feature_version": fver,
            "algorithm": algo,
            "trained_at": now - timedelta(days=9),
            "metrics": met,
            "params": par,
            "artifact_path": apath,
            "benchmark_label": blabel,
            "is_active": True,
        })
    _batch_insert(db, ModelVersion, mv_rows)

    rs_by_txn = {r["transaction_id"]: r for r in tx_data["rs_rows"]}
    pred_rows: list[dict[str, Any]] = []
    for idx, t in enumerate(tx_data["txn_rows"][:150]):
        rs = rs_by_txn[t["id"]]
        for mv_idx, (m_name, score_val) in enumerate([
            ("transaction_risk", rs["transaction_risk"]),
            ("walletguard", rs["ato_risk"]),
            ("anomaly_detection", rs["behavior_risk"]),
        ]):
            pred_rows.append({
                "id": _det_uuid(f"pred:{idx}:{mv_idx}"),
                "transaction_id": t["id"],
                "model_version_id": mv_rows[mv_idx]["id"],
                "model_name": m_name,
                "model_version": "v2.4.0-kaggle",
                "feature_version": "v3.1",
                "prediction": round(float(score_val) / 100.0, 4),
                "confidence": rs["confidence"],
                "details": {"scored_ms": 14.8},
                "created_at": rs["scored_at"],
            })
    _batch_insert(db, ModelPrediction, pred_rows)

    lead_uid = users[0].id if users else None
    if db.scalar(select(SystemConfig.key).where(SystemConfig.key == "risk_thresholds")) is None:
        _batch_insert(db, SystemConfig, [{
            "key": "risk_thresholds",
            "value": default_config(),
            "version": 1,
            "updated_by_id": lead_uid,
            "updated_at": now,
        }])

    event_rows = [
        {
            "id": _det_uuid(f"sysevt:{i}"),
            "occurred_at": now - timedelta(minutes=i * 15),
            "level": "WARN" if i in (2, 7) else "INFO",
            "component": ["ml_scoring", "walletguard", "graph_engine", "cloud_bootstrap"][i % 4],
            "message": f"Operational checkpoint #{i + 1}: 4-engine scoring pipeline nominal.",
            "details": {"latency_ms": 14.8, "environment": "cloud_seed"},
        }
        for i in range(16)
    ]
    _batch_insert(db, SystemEvent, event_rows)

    existing_audits = db.scalar(select(func.count(AuditLog.id))) or 0
    if existing_audits < 5:
        actor_email = users[0].email if users else "system@sentinelflow.demo"
        audit_rows = [
            {
                "id": _det_uuid(f"audit:{i}"),
                "occurred_at": now - timedelta(minutes=(i + 1) * 9),
                "actor_id": lead_uid,
                "actor_email": actor_email,
                "action": act,
                "resource_type": rtype,
                "resource_id": rid,
                "metadata": {"source": "cloud_bootstrap", "verified": True},
                "ip_address": "10.24.12.8",
                "session_ref": "sess-bootstrap",
                "request_id": f"req-seed-{i}",
            }
            for i, (act, rtype, rid) in enumerate([
                ("cloud_corpus_initialized", "system", "nexusguard-db"),
                ("model_registry_verified", "model", "v2.4.0-kaggle"),
                ("alert_triage_opened", "alert", "ALT-0000001"),
                ("case_assigned", "case", "CASE-00001"),
                ("network_cluster_indexed", "network", "WAL-5512"),
            ])
        ]
        _batch_insert(db, AuditLog, audit_rows)


def _sync_postgres_sequences(db: Session, counts: dict[str, int]) -> None:
    """Advance code sequences past seeded IDs so new UI actions never collide."""
    if db.bind is None or db.bind.dialect.name != "postgresql":
        return
    seq_targets = {
        "alert_code_seq": counts["alerts"] + 50,
        "case_code_seq": counts["cases"] + 50,
        "evidence_code_seq": counts["ev_seq"] + 50,
        "report_code_seq": counts["reports"] + 50,
    }
    for seq_name, next_val in seq_targets.items():
        db.execute(text("SELECT setval(:seq, :val, false)"), {"seq": seq_name, "val": next_val})


def analyze_database(engine: Engine) -> None:
    """Refresh PostgreSQL planner & pg_stat_user_tables row statistics after seeding."""
    if engine.dialect.name != "postgresql":
        return
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        conn.execute(text("ANALYZE"))


def seed_cloud_demo_if_empty(db: Session) -> bool:
    """Seed a compact, realistic operational dataset only if `transactions` is empty.

    Returns True when seeding ran, False when skipped because transactions already exist.
    """
    if db.scalar(select(Transaction.id).limit(1)) is not None:
        return False

    log.info("Empty transactions table detected; seeding compact cloud demo corpus...")
    rng = random.Random(2026)
    now = datetime.now(timezone.utc).replace(second=0, microsecond=0)
    users = list(db.scalars(select(User).order_by(User.created_at.asc())).all())

    ent = _seed_entities(db, rng, now)
    tx_data = _seed_transactions_and_risk(db, rng, now, ent)
    wf_counts = _seed_workflows_and_network(db, rng, now, ent, tx_data, users)
    _seed_models_and_system(db, now, tx_data, users)

    _sync_postgres_sequences(
        db,
        {
            "alerts": wf_counts["alerts"],
            "cases": wf_counts["cases"],
            "reports": wf_counts["reports"],
            "ev_seq": tx_data["ev_seq"],
        },
    )
    db.flush()
    log.info(
        "Cloud seed staged: %d customers, %d wallets, %d transactions, %d alerts, %d cases.",
        len(ent["cust_rows"]),
        len(ent["wallet_rows"]),
        len(tx_data["txn_rows"]),
        wf_counts["alerts"],
        wf_counts["cases"],
    )
    return True
