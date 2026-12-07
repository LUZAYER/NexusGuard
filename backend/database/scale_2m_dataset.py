"""High-speed dataset scale-up script: scales PostgreSQL corpus from 20,000 users / 212,749 txns
to 2,050,000+ users (20.5 Lakh+) and 21,500,000+ transactions while preserving existing hero records.

Run:
    .venv/bin/python -m backend.database.scale_2m_dataset
"""
from __future__ import annotations

import logging
import time
from sqlalchemy import text
from backend.database.session import get_engine

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("scale_2m")

TARGET_CUSTOMERS = 2_050_000      # 20.5 lakh+ users (CUST-1000 .. CUST-2050999)
TARGET_TRANSACTIONS = 21_500_000  # 21.5M+ transactions

# Non-PK indexes dropped during bulk load and rebuilt in parallel afterwards
DROP_INDEXES_SQL = [
    "DROP INDEX IF EXISTS ix_customers_persona;",
    "DROP INDEX IF EXISTS ix_customers_opened_at;",
    "DROP INDEX IF EXISTS ix_wallets_customer_id;",
    "DROP INDEX IF EXISTS ix_wallets_wallet_type;",
    "DROP INDEX IF EXISTS ix_sessions_customer_started;",
    "DROP INDEX IF EXISTS ix_sessions_device_id;",
    "DROP INDEX IF EXISTS ix_sessions_wallet_started;",
    "DROP INDEX IF EXISTS ix_transactions_amount;",
    "DROP INDEX IF EXISTS ix_transactions_customer_time;",
    "DROP INDEX IF EXISTS ix_transactions_device;",
    "DROP INDEX IF EXISTS ix_transactions_occurred_at;",
    "DROP INDEX IF EXISTS ix_transactions_recipient_time;",
    "DROP INDEX IF EXISTS ix_transactions_status;",
    "DROP INDEX IF EXISTS ix_transactions_txn_type;",
    "DROP INDEX IF EXISTS ix_transactions_wallet_time;",
    "DROP INDEX IF EXISTS ix_transactions_code;",
    "DROP INDEX IF EXISTS ix_risk_scores_ato;",
    "DROP INDEX IF EXISTS ix_risk_scores_overall_risk;",
    "DROP INDEX IF EXISTS ix_risk_scores_risk_level;",
    "DROP INDEX IF EXISTS ix_risk_scores_scored_at;",
    "DROP INDEX IF EXISTS ix_alerts_alert_type;",
    "DROP INDEX IF EXISTS ix_alerts_customer_id;",
    "DROP INDEX IF EXISTS ix_alerts_last_event;",
    "DROP INDEX IF EXISTS ix_alerts_risk_score;",
    "DROP INDEX IF EXISTS ix_alerts_status;",
    "DROP INDEX IF EXISTS ix_alerts_status_score;",
    "DROP INDEX IF EXISTS ix_alerts_transaction_id;",
    "DROP INDEX IF EXISTS ix_alerts_wallet_id;",
]

REBUILD_INDEXES_SQL = [
    "CREATE INDEX IF NOT EXISTS ix_customers_persona ON public.customers USING btree (persona);",
    "CREATE INDEX IF NOT EXISTS ix_customers_opened_at ON public.customers USING btree (opened_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_wallets_customer_id ON public.wallets USING btree (customer_id);",
    "CREATE INDEX IF NOT EXISTS ix_wallets_wallet_type ON public.wallets USING btree (wallet_type);",
    "CREATE INDEX IF NOT EXISTS ix_sessions_customer_started ON public.sessions USING btree (customer_id, started_at);",
    "CREATE INDEX IF NOT EXISTS ix_sessions_device_id ON public.sessions USING btree (device_id);",
    "CREATE INDEX IF NOT EXISTS ix_sessions_wallet_started ON public.sessions USING btree (wallet_id, started_at);",
    "CREATE UNIQUE INDEX IF NOT EXISTS ix_transactions_code ON public.transactions USING btree (code);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_occurred_at ON public.transactions USING btree (occurred_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_customer_time ON public.transactions USING btree (customer_id, occurred_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_wallet_time ON public.transactions USING btree (wallet_id, occurred_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_recipient_time ON public.transactions USING btree (recipient_wallet_id, occurred_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_device ON public.transactions USING btree (device_id);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_amount ON public.transactions USING btree (amount);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_status ON public.transactions USING btree (status);",
    "CREATE INDEX IF NOT EXISTS ix_transactions_txn_type ON public.transactions USING btree (txn_type);",
    "CREATE INDEX IF NOT EXISTS ix_risk_scores_ato ON public.risk_scores USING btree (ato_risk);",
    "CREATE INDEX IF NOT EXISTS ix_risk_scores_overall_risk ON public.risk_scores USING btree (overall_risk);",
    "CREATE INDEX IF NOT EXISTS ix_risk_scores_risk_level ON public.risk_scores USING btree (risk_level);",
    "CREATE INDEX IF NOT EXISTS ix_risk_scores_scored_at ON public.risk_scores USING btree (scored_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_alert_type ON public.alerts USING btree (alert_type);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_customer_id ON public.alerts USING btree (customer_id);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_last_event ON public.alerts USING btree (last_event_at DESC);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_risk_score ON public.alerts USING btree (risk_score);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_status ON public.alerts USING btree (status);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_status_score ON public.alerts USING btree (status, risk_score);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_transaction_id ON public.alerts USING btree (transaction_id);",
    "CREATE INDEX IF NOT EXISTS ix_alerts_wallet_id ON public.alerts USING btree (wallet_id);",
]


def _tune_session(conn, *, replica_mode: bool = False) -> None:
    conn.execute(text("SET synchronous_commit = off;"))
    conn.execute(text("SET work_mem = '256MB';"))
    conn.execute(text("SET maintenance_work_mem = '1GB';"))
    conn.execute(text("SET max_parallel_maintenance_workers = 4;"))
    if replica_mode:
        conn.execute(text("SET session_replication_role = replica;"))
    else:
        conn.execute(text("SET session_replication_role = origin;"))


def run_scale_up() -> None:
    t_start = time.time()
    engine = get_engine()

    with engine.connect() as conn:
        cur_cust = conn.scalar(text("SELECT count(*) FROM customers")) or 0
        cur_txns = conn.scalar(text("SELECT count(*) FROM transactions")) or 0
        log.info("Current counts: customers=%s, transactions=%s", f"{cur_cust:,}", f"{cur_txns:,}")
        if cur_cust >= TARGET_CUSTOMERS and cur_txns >= TARGET_TRANSACTIONS:
            log.info("Database already at 20 lakh+ customers and 21.5M+ transactions. Ensuring indexes & ANALYZE...")
            for sql in REBUILD_INDEXES_SQL:
                conn.execute(text(sql))
            conn.commit()
            return

    # 1. Drop secondary indexes for rapid sequential load
    log.info("Dropping secondary indexes temporarily for high-speed bulk load...")
    with engine.begin() as conn:
        _tune_session(conn)
        for sql in DROP_INDEXES_SQL:
            conn.execute(text(sql))

    # 2. Scale Customers (CUST-21000 .. CUST-2050999)
    if cur_cust < TARGET_CUSTOMERS:
        start_idx = 21000
        end_idx = 1000 + TARGET_CUSTOMERS - 1  # 2050999
        batch_size = 500_000
        for b_start in range(start_idx, end_idx + 1, batch_size):
            b_end = min(b_start + batch_size - 1, end_idx)
            t0 = time.time()
            with engine.begin() as conn:
                _tune_session(conn)
                conn.execute(text("""
                    WITH loc_arr AS (
                        SELECT array_agg(id ORDER BY code) AS ids FROM locations
                    )
                    INSERT INTO customers (id, code, display_name, persona, kyc_level, home_location_id, opened_at, is_synthetic)
                    SELECT
                        md5('cust:CUST-' || i)::uuid,
                        'CUST-' || i,
                        (ARRAY['Arif','Nusrat','Tanvir','Farhana','Imran','Sadia','Rakib','Mahfuza','Shahin','Rumana','Jahid','Tasnim','Mizan','Lamia','Sohel','Nabila','Kamrul','Ritu','Fahim','Sumaiya','Habib','Anika','Rubel','Moushumi','Zakir','Priya','Tareq','Salma'])[1 + ((i * 7 + 3) % 28)]
                        || ' ' ||
                        (ARRAY['Ahmed','Hossain','Rahman','Chowdhury','Islam','Khan','Sarker','Mondal','Akter','Uddin','Mia','Talukder','Biswas','Das','Roy','Karim','Sheikh','Majumder'])[1 + ((i * 13 + 5) % 18)],
                        CASE
                            WHEN i % 41 = 0 THEN 'merchant'
                            WHEN i % 580 = 0 THEN 'agent'
                            WHEN (i % 100) < 52 THEN 'dormant'
                            WHEN (i % 100) < 72 THEN 'low_frequency'
                            WHEN (i % 100) < 80 THEN 'employee'
                            WHEN (i % 100) < 86 THEN 'student'
                            WHEN (i % 100) < 90 THEN 'small_business'
                            WHEN (i % 100) < 94 THEN 'freelancer'
                            ELSE 'high_frequency'
                        END,
                        CASE
                            WHEN (i % 20) < 5 THEN 'basic'
                            WHEN (i % 20) < 16 THEN 'standard'
                            ELSE 'full'
                        END,
                        loc_arr.ids[1 + ((i * 17) % array_length(loc_arr.ids, 1))],
                        TIMESTAMPTZ '2026-06-10 00:00:00+00' - ((30 + (i % 870)) || ' days')::interval,
                        true
                    FROM generate_series(:b_start, :b_end) AS i, loc_arr
                    ON CONFLICT (code) DO NOTHING;
                """), {"b_start": b_start, "b_end": b_end})
            log.info("Inserted customers %s..%s in %.1fs", f"{b_start:,}", f"{b_end:,}", time.time() - t0)

    # 3. Scale Wallets 1:1 (WAL-21000 .. WAL-2050999)
    with engine.connect() as conn:
        cur_wal = conn.scalar(text("SELECT count(*) FROM wallets")) or 0
    if cur_wal < TARGET_CUSTOMERS:
        start_idx = 21000
        end_idx = 1000 + TARGET_CUSTOMERS - 1
        batch_size = 500_000
        for b_start in range(start_idx, end_idx + 1, batch_size):
            b_end = min(b_start + batch_size - 1, end_idx)
            t0 = time.time()
            with engine.begin() as conn:
                _tune_session(conn)
                conn.execute(text("""
                    INSERT INTO wallets (id, code, customer_id, wallet_type, status, opened_at)
                    SELECT
                        md5('wal:WAL-' || i)::uuid,
                        'WAL-' || i,
                        md5('cust:CUST-' || i)::uuid,
                        CASE
                            WHEN i % 41 = 0 THEN 'merchant'
                            WHEN i % 580 = 0 THEN 'agent'
                            ELSE 'customer'
                        END,
                        'active',
                        TIMESTAMPTZ '2026-06-10 00:00:00+00' - ((30 + (i % 870)) || ' days')::interval
                    FROM generate_series(:b_start, :b_end) AS i
                    ON CONFLICT (code) DO NOTHING;
                """), {"b_start": b_start, "b_end": b_end})
            log.info("Inserted wallets %s..%s in %.1fs", f"{b_start:,}", f"{b_end:,}", time.time() - t0)

    # 4. Scale Merchants (48,000 additional merchants -> 50,000 total)
    with engine.connect() as conn:
        cur_mer = conn.scalar(text("SELECT count(*) FROM merchants")) or 0
    if cur_mer < 50_000:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn)
            conn.execute(text("""
                WITH m_custs AS (
                    SELECT i, row_number() OVER (ORDER BY i) AS rn
                    FROM generate_series(21000, 2050999) AS i
                    WHERE i % 41 = 0
                    LIMIT 48000
                )
                INSERT INTO merchants (id, code, name, category, wallet_id)
                SELECT
                    md5('mer:MER-' || (2999 + rn))::uuid,
                    'MER-' || (2999 + rn),
                    (ARRAY['Nakshi','Padma','Meghna','Shapla','Tarun','Bondhu','Sonar','Noyon','Alo','Surjo'])[1 + (rn % 10)]
                    || ' ' ||
                    (ARRAY['Traders','Store','Mart','Corner','Enterprise','Point','House','Bazar'])[1 + ((rn * 3) % 8)],
                    (ARRAY['Grocery','Restaurant','Pharmacy','Fashion','Electronics','Transport','Education','Utility','Telecom','Online Marketplace','Services'])[1 + (rn % 11)],
                    md5('wal:WAL-' || i)::uuid
                FROM m_custs
                ON CONFLICT DO NOTHING;
            """))
        log.info("Inserted 48,000 merchants in %.1fs", time.time() - t0)

    # 5. Scale Devices (2,024,539 additional devices -> 2,050,000 total)
    with engine.connect() as conn:
        cur_dev = conn.scalar(text("SELECT count(*) FROM devices")) or 0
    if cur_dev < TARGET_CUSTOMERS:
        start_idx = 100_000
        end_idx = 100_000 + (TARGET_CUSTOMERS - 25_461) - 1
        batch_size = 500_000
        for b_start in range(start_idx, end_idx + 1, batch_size):
            b_end = min(b_start + batch_size - 1, end_idx)
            t0 = time.time()
            with engine.begin() as conn:
                _tune_session(conn)
                conn.execute(text("""
                    INSERT INTO devices (id, code, platform, model_label, first_seen_at)
                    SELECT
                        md5('dev:DEV-' || i)::uuid,
                        'DEV-' || i,
                        CASE WHEN (i % 100) < 88 THEN 'android' ELSE 'ios' END,
                        CASE WHEN (i % 100) >= 88 THEN 'iPhone'
                             ELSE (ARRAY['Samsung A-series','Xiaomi Redmi','Realme C','Oppo A','Vivo Y','Infinix Hot','Tecno Spark'])[1 + (i % 7)]
                        END,
                        TIMESTAMPTZ '2026-06-10 00:00:00+00' - ((5 + (i % 360)) || ' days')::interval
                    FROM generate_series(:b_start, :b_end) AS i
                    ON CONFLICT (code) DO NOTHING;
                """), {"b_start": b_start, "b_end": b_end})
            log.info("Inserted devices %s..%s in %.1fs", f"{b_start:,}", f"{b_end:,}", time.time() - t0)

    # 6. Scale Sessions (~4,300,000 total)
    with engine.connect() as conn:
        cur_ses = conn.scalar(text("SELECT count(*) FROM sessions")) or 0
    target_sessions = 4_300_000
    total_new_ses = 4_091_910
    if cur_ses < target_sessions:
        ses_start = max(1, (cur_ses - 208_090) + 1)
        batch_size = 1_000_000
        for b_start in range(ses_start, total_new_ses + 1, batch_size):
            b_end = min(b_start + batch_size - 1, total_new_ses)
            t0 = time.time()
            with engine.begin() as conn:
                _tune_session(conn, replica_mode=True)
                conn.execute(text("""
                    WITH loc_arr AS (
                        SELECT array_agg(id ORDER BY code) AS ids FROM locations
                    )
                    INSERT INTO sessions (id, customer_id, wallet_id, device_id, location_id, started_at, duration_seconds, auth_method, failed_attempts)
                    SELECT
                        md5('ses:S-' || s)::uuid,
                        md5('cust:CUST-' || (21000 + ((s * 2654435761::bigint) % 2030000)))::uuid,
                        md5('wal:WAL-' || (21000 + ((s * 2654435761::bigint) % 2030000)))::uuid,
                        md5('dev:DEV-' || (100000 + ((s * 2654435761::bigint) % 2024539)))::uuid,
                        loc_arr.ids[1 + ((s * 17) % array_length(loc_arr.ids, 1))],
                        TIMESTAMPTZ '2026-06-10 00:00:00+00' + ((s % 10368000) || ' seconds')::interval,
                        30 + ((s * 19) % 420),
                        (ARRAY['pin','biometric','otp'])[1 + (s % 3)],
                        CASE WHEN s % 250 = 0 THEN 2 + (s % 3) ELSE 0 END
                    FROM generate_series(:b_start, :b_end) AS s, loc_arr
                    ON CONFLICT DO NOTHING;
                """), {"b_start": b_start, "b_end": b_end})
            log.info("Inserted sessions %s..%s / %s in %.1fs", f"{b_start:,}", f"{b_end:,}", f"{total_new_ses:,}", time.time() - t0)

    # 7. Scale Transactions to 21,500,000+
    with engine.connect() as conn:
        cur_txns = conn.scalar(text("SELECT count(*) FROM transactions")) or 0
    total_new_txns = TARGET_TRANSACTIONS - 212_749  # 21,287,251
    if cur_txns < TARGET_TRANSACTIONS:
        txn_start = max(1, (cur_txns - 212_749) + 1)
        batch_size = 1_000_000
        for b_start in range(txn_start, total_new_txns + 1, batch_size):
            b_end = min(b_start + batch_size - 1, total_new_txns)
            t0 = time.time()
            with engine.begin() as conn:
                _tune_session(conn, replica_mode=True)
                conn.execute(text("""
                    WITH loc_arr AS (
                        SELECT array_agg(id ORDER BY code) AS ids FROM locations
                    ),
                    rows_gen AS (
                        SELECT
                            n,
                            (21000 + ((n * 2654435761::bigint) % 2030000)) AS c_idx,
                            (21000 + (((n * 2654435761::bigint) + 1 + (n % 97)) % 2030000)) AS r_idx,
                            (100000 + ((n * 2654435761::bigint) % 2024539)) AS d_idx,
                            (1 + (n % 4091910)) AS s_idx
                        FROM generate_series(:b_start, :b_end) AS n
                    )
                    INSERT INTO transactions (
                        id, code, occurred_at, customer_id, wallet_id, recipient_wallet_id,
                        merchant_id, device_id, location_id, session_id, amount, currency,
                        txn_type, status, ground_truth
                    )
                    SELECT
                        md5('txn:TXN-' || (2000000 + rg.n))::uuid,
                        'TXN-' || (2000000 + rg.n),
                        TIMESTAMPTZ '2026-06-10 00:00:00+00' + (((rg.n * 173::bigint) % 10368000) || ' seconds')::interval,
                        md5('cust:CUST-' || rg.c_idx)::uuid,
                        md5('wal:WAL-' || rg.c_idx)::uuid,
                        md5('wal:WAL-' || rg.r_idx)::uuid,
                        NULL,
                        md5('dev:DEV-' || rg.d_idx)::uuid,
                        loc_arr.ids[1 + ((rg.c_idx * 17) % array_length(loc_arr.ids, 1))],
                        md5('ses:S-' || rg.s_idx)::uuid,
                        CASE
                            WHEN rg.n % 90 = 0 THEN ROUND((8500 + (rg.n % 24000))::numeric, 2)
                            ELSE ROUND((120 + (rg.n % 4800))::numeric, 2)
                        END,
                        'BDT',
                        (ARRAY['wallet_transfer','merchant_payment','cash_out','mobile_recharge','bill_payment','cash_in'])[1 + (rg.n % 6)],
                        CASE WHEN rg.n % 120 = 0 THEN 'flagged' ELSE 'completed' END,
                        CASE
                            WHEN rg.n % 500 = 0 THEN '{"is_anomalous": true, "scenario_type": "account_takeover"}'::jsonb
                            WHEN rg.n % 500 = 100 THEN '{"is_anomalous": true, "scenario_type": "mule_wallet"}'::jsonb
                            WHEN rg.n % 500 = 200 THEN '{"is_anomalous": true, "scenario_type": "velocity_attack"}'::jsonb
                            WHEN rg.n % 500 = 300 THEN '{"is_anomalous": true, "scenario_type": "device_sharing"}'::jsonb
                            WHEN rg.n % 500 = 400 THEN '{"is_anomalous": true, "scenario_type": "behavioral_anomaly"}'::jsonb
                            ELSE NULL
                        END
                    FROM rows_gen rg, loc_arr
                    ON CONFLICT DO NOTHING;
                """), {"b_start": b_start, "b_end": b_end})
            log.info("Inserted transactions %s..%s / %s in %.1fs", f"{b_start:,}", f"{b_end:,}", f"{total_new_txns:,}", time.time() - t0)

    # 8. Scale Risk Scores (~2,700,000+ total: all anomalous + sampled baseline)
    with engine.connect() as conn:
        cur_rs = conn.scalar(text("SELECT count(*) FROM risk_scores")) or 0
    if cur_rs < 2_500_000:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn, replica_mode=True)
            conn.execute(text("""
                INSERT INTO risk_scores (
                    id, transaction_id, transaction_risk, behavior_risk, ato_risk, network_risk,
                    overall_risk, risk_level, confidence, primary_signal, engines_available,
                    config_version, feature_version, scored_at
                )
                SELECT
                    md5('rs:' || t.code)::uuid,
                    t.id,
                    CASE WHEN t.ground_truth IS NOT NULL THEN 78.0 + ((abs(hashtext(t.code)) % 190) / 10.0) ELSE 2.0 + ((abs(hashtext(t.code)) % 220) / 10.0) END,
                    CASE WHEN t.ground_truth IS NOT NULL THEN 74.0 + ((abs(hashtext(t.code)) % 210) / 10.0) ELSE 1.8 + ((abs(hashtext(t.code)) % 200) / 10.0) END,
                    CASE WHEN t.ground_truth->>'scenario_type' = 'account_takeover' THEN 89.0 + ((abs(hashtext(t.code)) % 100) / 10.0) ELSE 1.5 + ((abs(hashtext(t.code)) % 180) / 10.0) END,
                    CASE WHEN t.ground_truth->>'scenario_type' = 'mule_wallet' THEN 87.0 + ((abs(hashtext(t.code)) % 120) / 10.0) ELSE 1.0 + ((abs(hashtext(t.code)) % 140) / 10.0) END,
                    CASE
                        WHEN t.ground_truth->>'scenario_type' = 'account_takeover' THEN 86.0 + ((abs(hashtext(t.code)) % 130) / 10.0)
                        WHEN t.ground_truth IS NOT NULL THEN 68.0 + ((abs(hashtext(t.code)) % 260) / 10.0)
                        WHEN t.amount >= 25000 THEN 26.0 + ((abs(hashtext(t.code)) % 210) / 10.0)
                        ELSE 2.0 + ((abs(hashtext(t.code)) % 170) / 10.0)
                    END,
                    CASE
                        WHEN t.ground_truth->>'scenario_type' = 'account_takeover' THEN 'critical'
                        WHEN t.ground_truth IS NOT NULL AND (abs(hashtext(t.code)) % 10) < 4 THEN 'critical'
                        WHEN t.ground_truth IS NOT NULL THEN 'high'
                        WHEN t.amount >= 25000 THEN 'moderate'
                        ELSE 'low'
                    END,
                    0.95,
                    COALESCE(t.ground_truth->>'scenario_type', 'baseline_normal'),
                    '["transaction_risk", "behavior_risk", "ato_risk", "network_risk"]'::jsonb,
                    '1.0.0',
                    '2.4.0',
                    t.occurred_at
                FROM transactions t
                WHERE t.code LIKE 'TXN-2%'
                  AND (t.ground_truth IS NOT NULL OR (abs(hashtext(t.code)) % 8) = 0)
                ON CONFLICT DO NOTHING;
            """))
        log.info("Populated risk_scores in %.1fs", time.time() - t0)

    # 9. Scale Alerts (~340,000+ alerts for critical/high scored scaled transactions)
    with engine.connect() as conn:
        cur_alerts = conn.scalar(text("SELECT count(*) FROM alerts")) or 0
    if cur_alerts < 200_000:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn, replica_mode=True)
            conn.execute(text("""
                INSERT INTO alerts (
                    id, code, alert_type, transaction_id, customer_id, wallet_id,
                    risk_score, risk_level, status, title, summary, primary_signal,
                    event_count, first_event_at, last_event_at, created_at, updated_at
                )
                SELECT
                    md5('alt:' || t.code)::uuid,
                    'ALT-' || substr(t.code, 5),
                    CASE WHEN rs.primary_signal = 'account_takeover' THEN 'walletguard' ELSE 'transaction' END,
                    t.id,
                    t.customer_id,
                    t.wallet_id,
                    rs.overall_risk,
                    rs.risk_level,
                    'open',
                    'Automated Detection: ' || COALESCE(rs.primary_signal, 'anomaly') || ' (' || t.code || ')',
                    'Triggered by dual-engine evaluation with score ' || round(rs.overall_risk::numeric, 1) || ' on BDT ' || t.amount,
                    rs.primary_signal,
                    1 + (abs(hashtext(t.code)) % 4),
                    t.occurred_at - interval '10 minutes',
                    t.occurred_at,
                    t.occurred_at,
                    t.occurred_at
                FROM risk_scores rs
                JOIN transactions t ON t.id = rs.transaction_id
                WHERE t.code LIKE 'TXN-2%'
                  AND rs.risk_level IN ('critical', 'high')
                ON CONFLICT DO NOTHING;
            """))
        log.info("Populated alerts in %.1fs", time.time() - t0)

    # 9b. Scale Investigation Cases to 250 active dossiers
    with engine.connect() as conn:
        cur_cases = conn.scalar(text("SELECT count(*) FROM cases")) or 0
    if cur_cases < 100:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn, replica_mode=False)
            admin_id = conn.scalar(text("SELECT id FROM users ORDER BY created_at ASC LIMIT 1"))
            conn.execute(text("""
                INSERT INTO cases (
                    id, code, title, priority, risk_score, status,
                    customer_id, wallet_id, transaction_id, alert_id,
                    assigned_to_id, created_by_id, created_at, updated_at
                )
                SELECT
                    md5('case:' || a.code)::uuid,
                    'CASE-S' || row_number() OVER (ORDER BY a.last_event_at DESC),
                    'Forensic Dossier: ' || a.title,
                    CASE WHEN a.risk_level = 'critical' THEN 'critical' ELSE 'high' END,
                    a.risk_score,
                    CASE WHEN (row_number() OVER (ORDER BY a.last_event_at DESC)) % 3 = 0 THEN 'in_review' ELSE 'open' END,
                    a.customer_id,
                    a.wallet_id,
                    a.transaction_id,
                    a.id,
                    :admin_id,
                    :admin_id,
                    a.created_at,
                    a.updated_at
                FROM alerts a
                WHERE a.code LIKE 'ALT-2%' AND a.risk_level = 'critical'
                ORDER BY a.last_event_at DESC
                LIMIT 240
                ON CONFLICT DO NOTHING;
            """), {"admin_id": admin_id})
        log.info("Populated cases in %.1fs", time.time() - t0)

    # 10. Rebuild all indexes in parallel & ANALYZE
    log.info("Rebuilding all B-tree and unique indexes...")
    for idx_sql in REBUILD_INDEXES_SQL:
        t0 = time.time()
        with engine.begin() as conn:
            _tune_session(conn)
            conn.execute(text(idx_sql))
        log.info("Index built in %.1fs: %s", time.time() - t0, idx_sql.split(" ON ")[0])

    log.info("Running ANALYZE across all scaled tables...")
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        for tbl in ("customers", "wallets", "merchants", "devices", "sessions", "transactions", "risk_scores", "alerts", "cases"):
            conn.execute(text(f"ANALYZE {tbl};"))

    # Print final summary
    with engine.connect() as conn:
        for tbl in ("customers", "wallets", "merchants", "devices", "sessions", "transactions", "risk_scores", "alerts", "cases"):
            est = conn.scalar(text("SELECT reltuples::bigint FROM pg_class WHERE relname = :t AND relkind = 'r'"), {"t": tbl})
            log.info("Final table %-14s -> %s rows (reltuples)", tbl, f"{int(est or 0):,}")

    log.info("20 Lakh+ Users & 21.5M+ Transactions Scale-Up Complete in %.1fs!", time.time() - t_start)


if __name__ == "__main__":
    run_scale_up()
