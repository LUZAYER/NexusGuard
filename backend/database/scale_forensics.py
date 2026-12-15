"""Bulk forensic & operational dataset scaler matching 20.5L users & 21.5M transactions.

Idempotent, non-destructive PostgreSQL batch generator that preserves all seeded
hero entities (TXN-982173, WAL-9821, WAL-5512, WAL-8831, CUST-10492, CUST-1024,
DEV-8821) and RBAC users while scaling:
  - wallets:               2,050,000 -> 3,100,000 (+1,050,000 secondary/merchant/agent)
  - risk_scores:             602,133 -> ~2,880,000 (100% anomalies + 1/8 baseline across 21.5M txns)
  - alerts:                   46,293 -> ~215,000+ (all overall_risk >= 50)
  - evidence:                  5,289 -> ~480,000+ (multi-engine signals per high/critical txn)
  - cases:                       248 -> 25,000
  - case_notes:                   10 -> ~50,000
  - investigation_reports:         0 -> 10,000
  - network_nodes:                 0 -> ~60,000
  - network_edges:                 0 -> ~150,000
  - audit_logs:                  166 -> 50,000
"""
from __future__ import annotations

import logging
import time
from datetime import timedelta

from sqlalchemy import text

from backend.database.session import get_engine

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("scale_forensics")

TARGET_WALLETS = 3_100_000
TARGET_CASES = 25_000
TARGET_REPORTS = 10_000
TARGET_AUDIT_LOGS = 50_000

PERF_INDEXES_SQL = [
    "CREATE INDEX IF NOT EXISTS ix_alerts_type_created ON public.alerts USING btree (alert_type, created_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_cases_updated_at ON public.cases USING btree (updated_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_cases_alert_id ON public.cases USING btree (alert_id);",
    "CREATE INDEX IF NOT EXISTS ix_audit_logs_occurred_desc ON public.audit_logs USING btree (occurred_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_risk_scores_level_scored ON public.risk_scores USING btree (risk_level, scored_at DESC);",
]


def _tune_session(conn) -> None:
    conn.execute(text("SET synchronous_commit = off;"))
    conn.execute(text("SET work_mem = '256MB';"))
    conn.execute(text("SET maintenance_work_mem = '1GB';"))


def scale_wallets(engine) -> None:
    with engine.connect() as conn:
        cur = conn.scalar(text("SELECT count(*) FROM wallets")) or 0
    if cur >= TARGET_WALLETS:
        log.info("Wallets already at %s (>= %s).", f"{cur:,}", f"{TARGET_WALLETS:,}")
        return

    start_idx = 2_051_000
    end_idx = start_idx + (TARGET_WALLETS - cur) - 1
    batch_size = 350_000
    for b_start in range(start_idx, end_idx + 1, batch_size):
        b_end = min(b_start + batch_size - 1, end_idx)
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn)
            conn.execute(
                text(
                    """
                    INSERT INTO wallets (id, code, customer_id, wallet_type, status, opened_at)
                    SELECT
                        md5('wal:WAL-' || i)::uuid,
                        'WAL-' || i,
                        md5('cust:CUST-' || (21000 + ((i * 37) % 2030000)))::uuid,
                        CASE
                            WHEN (i % 100) < 65 THEN 'customer'
                            WHEN (i % 100) < 90 THEN 'merchant'
                            ELSE 'agent'
                        END,
                        CASE
                            WHEN (i % 100) < 95 THEN 'active'
                            WHEN (i % 100) < 98 THEN 'restricted'
                            ELSE 'frozen'
                        END,
                        TIMESTAMPTZ '2026-06-10 00:00:00+00' - ((5 + (i % 720)) || ' days')::interval
                    FROM generate_series(:b_start, :b_end) AS i
                    ON CONFLICT (code) DO NOTHING;
                    """
                ),
                {"b_start": b_start, "b_end": b_end},
            )
        log.info("Inserted wallets WAL-%s..WAL-%s in %.1fs", f"{b_start:,}", f"{b_end:,}", time.time() - t0)


def scale_risk_scores(engine) -> None:
    with engine.connect() as conn:
        cur_rs = conn.scalar(text("SELECT count(*) FROM risk_scores")) or 0
        min_dt, max_dt = conn.execute(text("SELECT min(occurred_at), max(occurred_at) FROM transactions")).one()

    log.info("Current risk_scores=%s; scoring window %s .. %s", f"{cur_rs:,}", min_dt, max_dt)
    if cur_rs >= 2_800_000:
        log.info("risk_scores already >= 2,800,000; skipping.")
        return

    # Walk 10-day time windows via ix_transactions_occurred_at so all 21.5M txns scan quickly
    step = timedelta(days=10)
    w_start = min_dt
    total_inserted = 0
    while w_start <= max_dt:
        w_end = w_start + step
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn)
            res = conn.execute(
                text(
                    """
                    INSERT INTO risk_scores (
                        id, transaction_id, transaction_risk, behavior_risk, ato_risk,
                        network_risk, overall_risk, risk_level, confidence, primary_signal,
                        engines_available, config_version, feature_version, scored_at
                    )
                    SELECT
                        md5('rs:' || t.id::text)::uuid,
                        t.id,
                        CASE
                            WHEN (t.ground_truth->>'is_anomalous') = 'true'
                                THEN 68.0 + (abs(hashtext(t.code)) % 30)::double precision
                            ELSE 3.0 + (abs(hashtext(t.code)) % 18)::double precision
                        END,
                        CASE
                            WHEN (t.ground_truth->>'is_anomalous') = 'true'
                                THEN 64.0 + (abs(hashtext(t.code || 'b')) % 34)::double precision
                            ELSE 2.5 + (abs(hashtext(t.code || 'b')) % 17)::double precision
                        END,
                        CASE
                            WHEN (t.ground_truth->>'scenario_type') IN ('account_takeover', 'device_sharing')
                                THEN 74.0 + (abs(hashtext(t.code || 'a')) % 25)::double precision
                            WHEN (t.ground_truth->>'is_anomalous') = 'true'
                                THEN 42.0 + (abs(hashtext(t.code || 'a')) % 45)::double precision
                            ELSE 2.0 + (abs(hashtext(t.code || 'a')) % 14)::double precision
                        END,
                        CASE
                            WHEN (t.ground_truth->>'scenario_type') IN ('mule_wallet', 'device_sharing')
                                THEN 72.0 + (abs(hashtext(t.code || 'n')) % 26)::double precision
                            ELSE 10.0 + (abs(hashtext(t.code || 'n')) % 20)::double precision
                        END,
                        CASE
                            WHEN (t.ground_truth->>'is_anomalous') = 'true'
                                THEN 68.0 + (abs(hashtext(t.code || 'o')) % 31)::double precision
                            WHEN (abs(hashtext(t.code || 'm')) % 40) = 0
                                THEN 26.0 + (abs(hashtext(t.code || 'o')) % 22)::double precision
                            ELSE 2.0 + (abs(hashtext(t.code || 'o')) % 22)::double precision
                        END,
                        CASE
                            WHEN (t.ground_truth->>'is_anomalous') = 'true' THEN
                                CASE WHEN (abs(hashtext(t.code || 'o')) % 31) >= 12 THEN 'critical' ELSE 'high' END
                            WHEN (abs(hashtext(t.code || 'm')) % 40) = 0 THEN 'moderate'
                            ELSE 'low'
                        END,
                        0.86 + ((abs(hashtext(t.code || 'c')) % 13) / 100.0),
                        CASE (t.ground_truth->>'scenario_type')
                            WHEN 'account_takeover' THEN 'new_device'
                            WHEN 'device_sharing' THEN 'device_shared_wallets'
                            WHEN 'mule_wallet' THEN 'mule_fan_in'
                            WHEN 'velocity_attack' THEN 'high_velocity'
                            WHEN 'behavioral_anomaly' THEN 'amount_deviation'
                            ELSE 'routine_baseline'
                        END,
                        '{"transaction": true, "behavior": true, "walletguard": true, "network": true}'::jsonb,
                        '1.0',
                        '2.0',
                        t.occurred_at + interval '15 milliseconds'
                    FROM transactions t
                    WHERE t.occurred_at >= :w_start AND t.occurred_at < :w_end
                      AND ((t.ground_truth->>'is_anomalous') = 'true' OR (abs(hashtext(t.code)) % 8) = 0)
                    ON CONFLICT (transaction_id) DO NOTHING;
                    """
                ),
                {"w_start": w_start, "w_end": w_end},
            )
            inserted = res.rowcount or 0
            total_inserted += inserted
        log.info(
            "Scored risk_scores window %s..%s: +%s rows in %.1fs",
            w_start.strftime("%Y-%m-%d"),
            w_end.strftime("%Y-%m-%d"),
            f"{inserted:,}",
            time.time() - t0,
        )
        w_start = w_end
    log.info("risk_scores scaling complete (+%s rows).", f"{total_inserted:,}")


def scale_alerts(engine) -> None:
    with engine.connect() as conn:
        cur_alerts = conn.scalar(text("SELECT count(*) FROM alerts")) or 0
    if cur_alerts >= 200_000:
        log.info("Alerts already at %s (>= 200,000); skipping.", f"{cur_alerts:,}")
        return

    t0 = time.time()
    with engine.begin() as conn:
        _tune_session(conn)
        res = conn.execute(
            text(
                """
                WITH analyst_pool AS (
                    SELECT array_agg(id ORDER BY email) AS ids FROM users
                )
                INSERT INTO alerts (
                    id, code, alert_type, transaction_id, customer_id, wallet_id,
                    risk_score, risk_level, status, title, summary, primary_signal,
                    event_count, first_event_at, last_event_at, assigned_to_id,
                    dismissal_reason, created_at, updated_at
                )
                SELECT
                    md5('alt:' || rs.transaction_id::text)::uuid,
                    'ALT-S' || upper(substring(md5('alt:' || rs.transaction_id::text) from 1 for 10)),
                    CASE
                        WHEN rs.ato_risk >= GREATEST(rs.transaction_risk, rs.behavior_risk) THEN 'walletguard'
                        WHEN COALESCE(rs.network_risk, 0) >= 65 THEN 'network'
                        ELSE 'transaction'
                    END,
                    t.id,
                    t.customer_id,
                    t.wallet_id,
                    rs.overall_risk,
                    rs.risk_level,
                    CASE (abs(hashtext(t.code)) % 20)
                        WHEN 0 THEN 'resolved'
                        WHEN 1 THEN 'resolved'
                        WHEN 2 THEN 'resolved'
                        WHEN 3 THEN 'in_review'
                        WHEN 4 THEN 'in_review'
                        WHEN 5 THEN 'in_review'
                        WHEN 6 THEN 'in_review'
                        WHEN 7 THEN 'new'
                        WHEN 8 THEN 'new'
                        WHEN 9 THEN 'new'
                        WHEN 10 THEN 'new'
                        ELSE 'open'
                    END,
                    CASE
                        WHEN rs.ato_risk >= GREATEST(rs.transaction_risk, rs.behavior_risk)
                            THEN 'Account Takeover Signal (' || COALESCE(rs.primary_signal, 'new_device') || ')'
                        WHEN COALESCE(rs.network_risk, 0) >= 65
                            THEN 'Syndicate Mule Ring Topology Alert'
                        ELSE 'High-Velocity / Amount Deviation Alert'
                    END,
                    'Automated scoring detected risk ' || round(rs.overall_risk::numeric, 1)
                        || '/100 on ' || t.code || ' (৳' || round(t.amount::numeric, 0) || '). Primary driver: '
                        || COALESCE(rs.primary_signal, 'anomaly') || '.',
                    COALESCE(rs.primary_signal, 'amount_deviation'),
                    1 + (abs(hashtext(t.code || 'ec')) % 5),
                    t.occurred_at - interval '12 minutes',
                    t.occurred_at,
                    CASE
                        WHEN (abs(hashtext(t.code)) % 20) <= 6
                            THEN ap.ids[1 + (abs(hashtext(t.code)) % array_length(ap.ids, 1))]
                        ELSE NULL
                    END,
                    NULL,
                    rs.scored_at,
                    rs.scored_at
                FROM risk_scores rs
                JOIN transactions t ON t.id = rs.transaction_id
                CROSS JOIN analyst_pool ap
                WHERE rs.overall_risk >= 50.0
                  AND NOT EXISTS (SELECT 1 FROM alerts a WHERE a.transaction_id = rs.transaction_id)
                ON CONFLICT (code) DO NOTHING;
                """
            )
        )
        inserted = res.rowcount or 0
    log.info("Inserted +%s alerts in %.1fs", f"{inserted:,}", time.time() - t0)


def scale_evidence(engine) -> None:
    t0 = time.time()
    with engine.connect() as conn:
        cur_ev = conn.scalar(text("SELECT count(*) FROM evidence")) or 0
        max_num = conn.scalar(text("SELECT COALESCE(max(substring(code from 4)::bigint), 5289) FROM evidence WHERE code ~ '^EV-[0-9]+$'")) or 5289

    if cur_ev >= 400_000:
        log.info("Evidence already at %s (>= 400,000); skipping.", f"{cur_ev:,}")
        return

    with engine.begin() as conn:
        _tune_session(conn)
        res = conn.execute(
            text(
                """
                WITH target_txns AS (
                    SELECT
                        rs.transaction_id,
                        t.code AS txn_code,
                        t.amount,
                        rs.overall_risk,
                        rs.risk_level,
                        rs.transaction_risk,
                        rs.behavior_risk,
                        rs.ato_risk,
                        COALESCE(rs.network_risk, 18.0) AS network_risk,
                        rs.primary_signal,
                        rs.scored_at
                    FROM risk_scores rs
                    JOIN transactions t ON t.id = rs.transaction_id
                    WHERE rs.overall_risk >= 50.0
                      AND NOT EXISTS (SELECT 1 FROM evidence e WHERE e.transaction_id = rs.transaction_id)
                ),
                expanded AS (
                    SELECT
                        tt.*,
                        rk.r AS rnk
                    FROM target_txns tt
                    CROSS JOIN LATERAL (
                        SELECT 1 AS r
                        UNION ALL SELECT 2
                        UNION ALL SELECT 3 WHERE tt.overall_risk >= 68.0
                    ) rk
                ),
                numbered AS (
                    SELECT
                        e.*,
                        row_number() OVER (ORDER BY e.scored_at, e.transaction_id, e.rnk) AS seq_n
                    FROM expanded e
                )
                INSERT INTO evidence (
                    id, code, transaction_id, signal, category, severity, source,
                    value, baseline, explanation, confidence, rank, details, created_at
                )
                SELECT
                    md5('ev:' || n.transaction_id::text || ':' || n.rnk)::uuid,
                    'EV-' || lpad((:base_num + n.seq_n)::text, 7, '0'),
                    n.transaction_id,
                    CASE n.rnk
                        WHEN 1 THEN COALESCE(n.primary_signal, 'amount_deviation')
                        WHEN 2 THEN CASE WHEN n.ato_risk >= 65 THEN 'new_device' ELSE 'high_velocity' END
                        ELSE 'mule_fan_in'
                    END,
                    CASE n.rnk
                        WHEN 1 THEN 'transaction'
                        WHEN 2 THEN 'walletguard'
                        ELSE 'network'
                    END,
                    CASE
                        WHEN n.rnk = 1 AND n.overall_risk >= 75 THEN 'critical'
                        WHEN n.rnk = 2 AND n.ato_risk >= 75 THEN 'critical'
                        WHEN n.rnk = 3 THEN 'high'
                        ELSE 'high'
                    END,
                    CASE n.rnk
                        WHEN 1 THEN 'Transaction Risk Engine'
                        WHEN 2 THEN 'WalletGuard Session Intelligence'
                        ELSE 'Network Intelligence Engine'
                    END,
                    CASE n.rnk
                        WHEN 1 THEN '৳' || round(n.amount::numeric, 0)::text
                        WHEN 2 THEN 'Unrecognized device + ' || (2 + (abs(hashtext(n.txn_code)) % 5))::text || ' txns / 10m'
                        ELSE (3 + (abs(hashtext(n.txn_code || 'c')) % 9))::text || '-wallet cluster hop'
                    END,
                    CASE n.rnk
                        WHEN 1 THEN '৳1,250 historical median'
                        WHEN 2 THEN 'Trusted KYC device (1 txn / day avg)'
                        ELSE 'Isolated P2P degree <= 2'
                    END,
                    CASE n.rnk
                        WHEN 1 THEN 'Transaction ' || n.txn_code || ' amount ৳' || round(n.amount::numeric, 0)::text
                                    || ' deviates sharply from account baseline (score ' || round(n.transaction_risk::numeric, 1) || ').'
                        WHEN 2 THEN 'Session & device telemetry flagged anomalous device posture or velocity burst (ATO score '
                                    || round(n.ato_risk::numeric, 1) || ').'
                        ELSE 'Recipient topology exhibits fan-in mule cluster structuring (network score '
                             || round(n.network_risk::numeric, 1) || ').'
                    END,
                    LEAST(0.99, GREATEST(0.75, n.overall_risk / 100.0)),
                    n.rnk,
                    jsonb_build_object(
                        'txn_code', n.txn_code,
                        'amount', n.amount,
                        'overall_risk', n.overall_risk,
                        'rank', n.rnk
                    ),
                    n.scored_at
                FROM numbered n
                ON CONFLICT (code) DO NOTHING;
                """
            ),
            {"base_num": int(max_num)},
        )
        inserted = res.rowcount or 0
    log.info("Inserted +%s evidence rows in %.1fs", f"{inserted:,}", time.time() - t0)


def scale_cases_and_notes_and_reports(engine) -> None:
    with engine.connect() as conn:
        cur_cases = conn.scalar(text("SELECT count(*) FROM cases")) or 0
        max_s = conn.scalar(text("SELECT COALESCE(max(substring(code from 7)::bigint), 240) FROM cases WHERE code ~ '^CASE-S[0-9]+$'")) or 240

    needed_cases = max(0, TARGET_CASES - cur_cases)
    if needed_cases > 0:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn)
            res = conn.execute(
                text(
                    """
                    WITH user_pool AS (
                        SELECT array_agg(id ORDER BY email) AS ids FROM users
                    ),
                    candidates AS (
                        SELECT
                            a.id AS alert_id,
                            a.code AS alert_code,
                            a.alert_type,
                            a.risk_score,
                            a.risk_level,
                            a.customer_id,
                            a.wallet_id,
                            a.transaction_id,
                            a.last_event_at,
                            c.display_name AS cust_name,
                            row_number() OVER (ORDER BY a.risk_score DESC, a.last_event_at DESC, a.id) AS rn
                        FROM alerts a
                        JOIN customers c ON c.id = a.customer_id
                        WHERE a.risk_score >= 68.0
                          AND NOT EXISTS (SELECT 1 FROM cases cs WHERE cs.alert_id = a.id)
                        LIMIT :limit_n
                    )
                    INSERT INTO cases (
                        id, code, title, priority, risk_score, status,
                        customer_id, wallet_id, transaction_id, alert_id,
                        assigned_to_id, created_by_id, resolution, resolution_note,
                        created_at, updated_at, resolved_at
                    )
                    SELECT
                        md5('case:' || ca.alert_id::text)::uuid,
                        'CASE-S' || (:base_s + ca.rn),
                        CASE ca.alert_type
                            WHEN 'walletguard' THEN 'Account Takeover Investigation — ' || ca.cust_name
                            WHEN 'network' THEN 'Mule Syndicate Network Escalation — ' || ca.cust_name
                            ELSE 'High-Risk Transaction Escalation — ' || ca.cust_name
                        END,
                        CASE WHEN ca.risk_score >= 80.0 THEN 'critical' ELSE 'high' END,
                        ca.risk_score,
                        CASE (ca.rn % 20)
                            WHEN 0 THEN 'resolved'
                            WHEN 1 THEN 'resolved'
                            WHEN 2 THEN 'resolved'
                            WHEN 3 THEN 'resolved'
                            WHEN 4 THEN 'resolved'
                            WHEN 5 THEN 'in_progress'
                            WHEN 6 THEN 'in_progress'
                            WHEN 7 THEN 'in_progress'
                            WHEN 8 THEN 'in_review'
                            WHEN 9 THEN 'in_review'
                            WHEN 10 THEN 'in_review'
                            WHEN 11 THEN 'in_review'
                            WHEN 12 THEN 'in_review'
                            ELSE 'open'
                        END,
                        ca.customer_id,
                        ca.wallet_id,
                        ca.transaction_id,
                        ca.alert_id,
                        up.ids[1 + (ca.rn % array_length(up.ids, 1))],
                        up.ids[1 + ((ca.rn + 3) % array_length(up.ids, 1))],
                        CASE
                            WHEN (ca.rn % 20) <= 4 THEN
                                CASE WHEN (ca.rn % 5) = 0 THEN 'false_positive_cleared' ELSE 'confirmed_fraud_mitigated' END
                            ELSE NULL
                        END,
                        CASE
                            WHEN (ca.rn % 20) <= 4 THEN 'Compliance review completed with device KYC check and BFIU disposition.'
                            ELSE NULL
                        END,
                        ca.last_event_at,
                        ca.last_event_at + interval '2 hours',
                        CASE
                            WHEN (ca.rn % 20) <= 4 THEN ca.last_event_at + interval '6 hours'
                            ELSE NULL
                        END
                    FROM candidates ca
                    CROSS JOIN user_pool up
                    ON CONFLICT (code) DO NOTHING;
                    """
                ),
                {"limit_n": needed_cases, "base_s": int(max_s)},
            )
            log.info("Inserted +%s cases in %.1fs", f"{res.rowcount or 0:,}", time.time() - t0)

    # Case notes (2 per case lacking notes -> ~50,000)
    t0 = time.time()
    with engine.begin() as conn:
        _tune_session(conn)
        res = conn.execute(
            text(
                """
                WITH user_pool AS (
                    SELECT array_agg(id ORDER BY email) AS ids FROM users
                ),
                missing_cases AS (
                    SELECT
                        cs.id AS case_id,
                        cs.code AS case_code,
                        cs.risk_score,
                        cs.priority,
                        cs.status,
                        cs.created_at,
                        row_number() OVER (ORDER BY cs.created_at, cs.id) AS rn
                    FROM cases cs
                    WHERE NOT EXISTS (SELECT 1 FROM case_notes cn WHERE cn.case_id = cs.id)
                ),
                note_pairs AS (
                    SELECT mc.*, n.idx
                    FROM missing_cases mc
                    CROSS JOIN (VALUES (1), (2)) AS n(idx)
                )
                INSERT INTO case_notes (id, case_id, alert_id, author_id, body, created_at)
                SELECT
                    md5('cn:' || np.case_id::text || ':' || np.idx)::uuid,
                    np.case_id,
                    NULL,
                    up.ids[1 + ((np.rn + np.idx) % array_length(up.ids, 1))],
                    CASE np.idx
                        WHEN 1 THEN 'Automated triage initialized for ' || np.case_code
                                    || ' (priority=' || np.priority || ', composite score='
                                    || round(np.risk_score::numeric, 1) || '/100). Multi-engine evidence linked.'
                        ELSE 'Investigator verification log: Checked MFS wallet linkage, session telemetry, and KYC tier; current workflow state: '
                             || np.status || '.'
                    END,
                    np.created_at + (np.idx * interval '25 minutes')
                FROM note_pairs np
                CROSS JOIN user_pool up
                ON CONFLICT (id) DO NOTHING;
                """
            )
        )
        log.info("Inserted +%s case_notes in %.1fs", f"{res.rowcount or 0:,}", time.time() - t0)

    # Investigation reports (10,000 formal reports across top cases)
    with engine.connect() as conn:
        cur_rep = conn.scalar(text("SELECT count(*) FROM investigation_reports")) or 0
    needed_rep = max(0, TARGET_REPORTS - cur_rep)
    if needed_rep > 0:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn)
            res = conn.execute(
                text(
                    """
                    WITH user_pool AS (
                        SELECT array_agg(id ORDER BY email) AS ids FROM users
                    ),
                    target_cases AS (
                        SELECT
                            cs.id AS case_id,
                            cs.code AS case_code,
                            cs.title,
                            cs.priority,
                            cs.risk_score,
                            cs.status,
                            cs.updated_at,
                            row_number() OVER (ORDER BY cs.risk_score DESC, cs.created_at DESC, cs.id) AS rn
                        FROM cases cs
                        WHERE NOT EXISTS (SELECT 1 FROM investigation_reports ir WHERE ir.case_id = cs.id)
                        LIMIT :limit_n
                    )
                    INSERT INTO investigation_reports (id, code, case_id, payload, generated_by_id, created_at)
                    SELECT
                        md5('ir:' || tc.case_id::text)::uuid,
                        'IR-' || lpad((:cur_rep + tc.rn)::text, 6, '0'),
                        tc.case_id,
                        jsonb_build_object(
                            'case_code', tc.case_code,
                            'title', tc.title,
                            'priority', tc.priority,
                            'risk_score', tc.risk_score,
                            'status', tc.status,
                            'regulatory_framework', 'BFIU / FATF Rec 10 & 16',
                            'recommended_action', CASE WHEN tc.risk_score >= 80 THEN 'HOLD_AND_STR_REVIEW' ELSE 'ENHANCED_CDD' END,
                            'summary', 'Structured multi-engine AML/ATO dossier prepared for compliance authorization.'
                        ),
                        up.ids[1 + (tc.rn % array_length(up.ids, 1))],
                        tc.updated_at + interval '10 minutes'
                    FROM target_cases tc
                    CROSS JOIN user_pool up
                    ON CONFLICT (code) DO NOTHING;
                    """
                ),
                {"limit_n": needed_rep, "cur_rep": int(cur_rep)},
            )
            log.info("Inserted +%s investigation_reports in %.1fs", f"{res.rowcount or 0:,}", time.time() - t0)


def scale_network_graph(engine) -> None:
    t0 = time.time()
    with engine.connect() as conn:
        cur_nodes = conn.scalar(text("SELECT count(*) FROM network_nodes")) or 0
        cur_edges = conn.scalar(text("SELECT count(*) FROM network_edges")) or 0

    if cur_nodes >= 50_000 and cur_edges >= 120_000:
        log.info("Network graph already scaled (nodes=%s, edges=%s).", f"{cur_nodes:,}", f"{cur_edges:,}")
        return

    with engine.begin() as conn:
        _tune_session(conn)
        # 1. Seed flagged sender wallets, recipient wallets, and devices from top high-risk alerts
        res_n1 = conn.execute(
            text(
                """
                WITH top_txns AS (
                    SELECT t.wallet_id, t.recipient_wallet_id, t.device_id, a.risk_score, a.last_event_at
                    FROM alerts a
                    JOIN transactions t ON t.id = a.transaction_id
                    ORDER BY a.risk_score DESC, a.last_event_at DESC
                    LIMIT 40000
                ),
                wallet_ids AS (
                    SELECT wallet_id AS wid, MAX(risk_score) AS rscore, MAX(last_event_at) AS ts FROM top_txns GROUP BY wallet_id
                    UNION
                    SELECT recipient_wallet_id AS wid, MAX(risk_score) AS rscore, MAX(last_event_at) AS ts
                    FROM top_txns WHERE recipient_wallet_id IS NOT NULL GROUP BY recipient_wallet_id
                )
                INSERT INTO network_nodes (id, code, node_type, label, risk_score, metrics, computed_at)
                SELECT
                    md5('nn:wallet:' || w.code)::uuid,
                    w.code,
                    'wallet',
                    CASE WHEN w.wallet_type = 'merchant' THEN 'Merchant ' || w.code
                         WHEN w.wallet_type = 'agent' THEN 'Agent ' || w.code
                         ELSE 'Wallet ' || w.code END,
                    MAX(wi.rscore),
                    jsonb_build_object('wallet_type', w.wallet_type, 'status', w.status),
                    MAX(wi.ts)
                FROM wallet_ids wi
                JOIN wallets w ON w.id = wi.wid
                GROUP BY w.code, w.wallet_type, w.status
                ON CONFLICT (code, node_type) DO NOTHING;
                """
            )
        )
        res_n2 = conn.execute(
            text(
                """
                WITH top_devs AS (
                    SELECT t.device_id, MAX(a.risk_score) AS rscore, MAX(a.last_event_at) AS ts
                    FROM alerts a
                    JOIN transactions t ON t.id = a.transaction_id
                    WHERE t.device_id IS NOT NULL
                    GROUP BY t.device_id
                    ORDER BY MAX(a.risk_score) DESC
                    LIMIT 20000
                )
                INSERT INTO network_nodes (id, code, node_type, label, risk_score, metrics, computed_at)
                SELECT
                    md5('nn:device:' || d.code)::uuid,
                    d.code,
                    'device',
                    d.model_label || ' (' || d.code || ')',
                    td.rscore,
                    jsonb_build_object('platform', d.platform),
                    td.ts
                FROM top_devs td
                JOIN devices d ON d.id = td.device_id
                ON CONFLICT (code, node_type) DO NOTHING;
                """
            )
        )
        # 2. Populate network_edges from high-risk transactions linking existing network_nodes
        res_e1 = conn.execute(
            text(
                """
                WITH flagged_txns AS (
                    SELECT t.wallet_id, t.recipient_wallet_id, t.amount, t.occurred_at
                    FROM alerts a
                    JOIN transactions t ON t.id = a.transaction_id
                    WHERE t.recipient_wallet_id IS NOT NULL
                    ORDER BY a.risk_score DESC
                    LIMIT 120000
                )
                INSERT INTO network_edges (id, source_id, target_id, edge_type, weight, amount_total, first_seen_at, last_seen_at)
                SELECT
                    md5('ne:' || ns.id::text || ':' || nt.id::text || '-sent_to')::uuid,
                    ns.id,
                    nt.id,
                    'sent_to',
                    count(*)::integer,
                    sum(ft.amount),
                    min(ft.occurred_at),
                    max(ft.occurred_at)
                FROM flagged_txns ft
                JOIN wallets ws ON ws.id = ft.wallet_id
                JOIN wallets wt ON wt.id = ft.recipient_wallet_id
                JOIN network_nodes ns ON ns.code = ws.code AND ns.node_type = 'wallet'
                JOIN network_nodes nt ON nt.code = wt.code AND nt.node_type = 'wallet'
                WHERE ns.id <> nt.id
                GROUP BY ns.id, nt.id
                ON CONFLICT (source_id, target_id, edge_type) DO NOTHING;
                """
            )
        )
        res_e2 = conn.execute(
            text(
                """
                WITH dev_txns AS (
                    SELECT t.wallet_id, t.device_id, t.amount, t.occurred_at
                    FROM alerts a
                    JOIN transactions t ON t.id = a.transaction_id
                    WHERE t.device_id IS NOT NULL
                    ORDER BY a.risk_score DESC
                    LIMIT 120000
                )
                INSERT INTO network_edges (id, source_id, target_id, edge_type, weight, amount_total, first_seen_at, last_seen_at)
                SELECT
                    md5('ne:' || nw.id::text || ':' || nd.id::text || '-used_device')::uuid,
                    nw.id,
                    nd.id,
                    'used_device',
                    count(*)::integer,
                    sum(dt.amount),
                    min(dt.occurred_at),
                    max(dt.occurred_at)
                FROM dev_txns dt
                JOIN wallets w ON w.id = dt.wallet_id
                JOIN devices d ON d.id = dt.device_id
                JOIN network_nodes nw ON nw.code = w.code AND nw.node_type = 'wallet'
                JOIN network_nodes nd ON nd.code = d.code AND nd.node_type = 'device'
                GROUP BY nw.id, nd.id
                ON CONFLICT (source_id, target_id, edge_type) DO NOTHING;
                """
            )
        )
    log.info(
        "Populated network graph (+%s wallet nodes, +%s device nodes, +%s sent_to edges, +%s used_device edges) in %.1fs",
        f"{res_n1.rowcount or 0:,}",
        f"{res_n2.rowcount or 0:,}",
        f"{res_e1.rowcount or 0:,}",
        f"{res_e2.rowcount or 0:,}",
        time.time() - t0,
    )


def scale_audit_logs(engine) -> None:
    with engine.connect() as conn:
        cur_audit = conn.scalar(text("SELECT count(*) FROM audit_logs")) or 0
    needed = max(0, TARGET_AUDIT_LOGS - cur_audit)
    if needed <= 0:
        log.info("audit_logs already at %s (>= %s); skipping.", f"{cur_audit:,}", f"{TARGET_AUDIT_LOGS:,}")
        return

    t0 = time.time()
    with engine.begin() as conn:
        _tune_session(conn)
        res = conn.execute(
            text(
                """
                WITH actors AS (
                    SELECT array_agg(id ORDER BY email) AS ids, array_agg(email ORDER BY email) AS emails
                    FROM users
                ),
                case_src AS (
                    SELECT
                        cs.id AS case_id,
                        cs.code AS case_code,
                        cs.status,
                        cs.risk_score,
                        cs.created_at,
                        row_number() OVER (ORDER BY cs.created_at, cs.id) AS rn
                    FROM cases cs
                    LIMIT 25000
                ),
                expanded AS (
                    SELECT cs.*, k.step_no, row_number() OVER (ORDER BY cs.rn, k.step_no) AS seq_n
                    FROM case_src cs
                    CROSS JOIN (VALUES (1), (2)) AS k(step_no)
                    LIMIT :limit_n
                )
                INSERT INTO audit_logs (
                    id, occurred_at, actor_id, actor_email, action,
                    resource_type, resource_id, metadata, ip_address, session_ref, request_id
                )
                SELECT
                    md5('aud:' || e.case_id::text || ':' || e.step_no)::uuid,
                    e.created_at + (e.step_no * interval '18 minutes'),
                    act.ids[1 + (e.seq_n % array_length(act.ids, 1))],
                    act.emails[1 + (e.seq_n % array_length(act.emails, 1))],
                    CASE ((e.seq_n + e.step_no) % 6)
                        WHEN 0 THEN 'create_case'
                        WHEN 1 THEN 'view_transaction_detail'
                        WHEN 2 THEN 'add_case_note'
                        WHEN 3 THEN 'update_case_status'
                        WHEN 4 THEN 'export_investigation_report'
                        ELSE 'user_login'
                    END,
                    CASE ((e.seq_n + e.step_no) % 6)
                        WHEN 1 THEN 'transaction'
                        WHEN 4 THEN 'report'
                        WHEN 5 THEN 'auth'
                        ELSE 'case'
                    END,
                    e.case_code,
                    jsonb_build_object(
                        'case_code', e.case_code,
                        'risk_score', e.risk_score,
                        'status', e.status,
                        'sha256_prefix', substring(md5('hash:' || e.case_code || ':' || e.step_no) from 1 for 16)
                    ),
                    '10.24.' || (1 + (e.seq_n % 250))::text || '.' || (10 + (e.seq_n % 200))::text,
                    'sess-' || substring(md5(e.seq_n::text) from 1 for 12),
                    'req-' || substring(md5('req:' || e.seq_n::text) from 1 for 12)
                FROM expanded e
                CROSS JOIN actors act
                ON CONFLICT (id) DO NOTHING;
                """
            ),
            {"limit_n": needed},
        )
        log.info("Inserted +%s audit_logs in %.1fs", f"{res.rowcount or 0:,}", time.time() - t0)


def ensure_indexes_and_analyze(engine) -> None:
    t0 = time.time()
    with engine.begin() as conn:
        _tune_session(conn)
        for sql in PERF_INDEXES_SQL:
            conn.execute(text(sql))
    with engine.connect() as conn:
        conn.execution_options(isolation_level="AUTOCOMMIT").execute(
            text(
                "ANALYZE wallets; ANALYZE risk_scores; ANALYZE alerts; ANALYZE evidence; "
                "ANALYZE cases; ANALYZE case_notes; ANALYZE investigation_reports; "
                "ANALYZE network_nodes; ANALYZE network_edges; ANALYZE audit_logs;"
            )
        )
    log.info("Operational indexes ensured and ANALYZE complete in %.1fs", time.time() - t0)


def print_summary(engine) -> None:
    tables = [
        "customers",
        "wallets",
        "devices",
        "sessions",
        "transactions",
        "risk_scores",
        "alerts",
        "evidence",
        "cases",
        "case_notes",
        "investigation_reports",
        "network_nodes",
        "network_edges",
        "audit_logs",
    ]
    with engine.connect() as conn:
        log.info("--- FINAL DATABASE COUNTS ---")
        for tbl in tables:
            est = conn.scalar(
                text("SELECT GREATEST(reltuples::bigint, 0) FROM pg_class WHERE relname = :t AND relkind = 'r'"),
                {"t": tbl},
            )
            if est is not None and est >= 500_000:
                log.info("  %-24s ~%s (reltuples)", tbl, f"{int(est):,}")
            else:
                exact = conn.scalar(text(f"SELECT count(*) FROM {tbl}")) or 0
                log.info("  %-24s %s", tbl, f"{int(exact):,}")


def main() -> None:
    t_all = time.time()
    engine = get_engine()
    scale_wallets(engine)
    scale_risk_scores(engine)
    scale_alerts(engine)
    scale_evidence(engine)
    scale_cases_and_notes_and_reports(engine)
    scale_network_graph(engine)
    scale_audit_logs(engine)
    ensure_indexes_and_analyze(engine)
    print_summary(engine)
    log.info("Completed full forensic dataset scaling in %.1fs", time.time() - t_all)


if __name__ == "__main__":
    main()
