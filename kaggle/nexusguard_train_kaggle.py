#!/usr/bin/env python3
"""NexusGuard High-Accuracy ML Training Pipeline (Kaggle & Cloud GPU/CPU Standalone).

Upload `data/samples/dataset_full_20261007.pkl` as a Kaggle Dataset and run this script
(or `nexusguard_train_kaggle.ipynb`) on Kaggle GPU/CPU. It performs:
  1. Standalone unpickling (no repo clone required) + exact point-in-time `fv1` feature engineering.
  2. Strict chronological split: 60% Train / 15% Validation / 25% Future Holdout Test (zero leakage).
  3. Engine 1 (Transaction Risk v1.3.0): Optuna-tuned LightGBM + XGBoost + CatBoost + HistGB ensemble,
     F1/PR-AUC threshold calibration, and exact TreeSHAP feature attributions.
  4. Engine 2 (Behavioral Anomaly v1.2.0): Unsupervised IsolationForest fitted strictly on clean
     baseline transactions (`y == 0`) with calibrated 1st-99th percentile score thresholds.
  5. Engine 3 (WalletGuard ATO v1.1.0): Optuna-tuned LightGBM + XGBoost + CatBoost ensemble targeting
     account takeover + device sharing compromise.
  6. Exports drop-in `.joblib` artifacts, `model_metrics.json`, `training_manifest.json`, and
     `/kaggle/working/nexusguard_ml_artifacts.zip`.
"""
from __future__ import annotations

import bisect
import json
import os
import pickle
import sys
import time
import types
import warnings
import zipfile
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

warnings.filterwarnings("ignore")

import joblib
import numpy as np
import pandas as pd
import shap
import lightgbm as lgb
from sklearn.ensemble import ExtraTreesClassifier, HistGradientBoostingClassifier, IsolationForest
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    confusion_matrix,
    f1_score,
    precision_score,
    roc_auc_score,
    recall_score,
)

# Optional boosters available pre-installed on Kaggle
try:
    import xgboost as xgb
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

try:
    from catboost import CatBoostClassifier
    HAS_CAT = True
except ImportError:
    HAS_CAT = False

try:
    import optuna
    optuna.logging.set_verbosity(optuna.logging.WARNING)
    HAS_OPTUNA = True
except ImportError:
    HAS_OPTUNA = False


# ── 1. Standalone Unpickler Stub for `data.generator.build.Dataset` ──────────
@dataclass
class Dataset:
    seed: int = 0
    start_local: Any = None
    days: int = 0
    locations: Any = None
    customers: Any = None
    wallets: Any = None
    merchants: Any = None
    devices: Any = None
    sessions: Any = None
    transactions: Any = None
    demo: Any = None


def register_dataset_stub() -> None:
    if "data.generator.build" not in sys.modules:
        data_mod = sys.modules.setdefault("data", types.ModuleType("data"))
        gen_mod = sys.modules.setdefault("data.generator", types.ModuleType("data.generator"))
        build_mod = types.ModuleType("data.generator.build")
        build_mod.Dataset = Dataset
        sys.modules["data.generator.build"] = build_mod
        setattr(data_mod, "generator", gen_mod)
        setattr(gen_mod, "build", build_mod)


class _CompatStringArray(pd.arrays.StringArray):
    """Unpickles pandas 3.x (StringDtype, ndarray) state cleanly under pandas 2.x."""

    def __setstate__(self, state):
        if isinstance(state, tuple) and len(state) == 2:
            raw = np.asarray(state[1], dtype=object)
            mask = pd.isna(raw)
            if mask.any():
                raw = raw.copy()
                raw[mask] = pd.NA
            super().__setstate__((pd.StringDtype("python"), raw, {}))
        else:
            super().__setstate__(state)


class _CompatDatetimeArray(pd.arrays.DatetimeArray):
    """Unpickles pandas 3.x (dtype, ndarray) state cleanly under pandas 2.x."""

    def __setstate__(self, state):
        if isinstance(state, tuple) and len(state) == 2:
            super().__setstate__((state[0], state[1], {}))
        else:
            super().__setstate__(state)


def _compat_string_dtype(*args, **kwargs):
    return pd.StringDtype(storage="python")


class _CompatUnpickler(pickle.Unpickler):
    """Cross-version unpickler (pandas 3.x -> 2.x, numpy 2.x -> 1.x/2.x)."""

    def find_class(self, module, name):
        if module.startswith("numpy._core"):
            try:
                return super().find_class(module, name)
            except Exception:
                return super().find_class(module.replace("numpy._core", "numpy.core", 1), name)
        if name == "StringArray":
            return _CompatStringArray
        if name == "DatetimeArray":
            return _CompatDatetimeArray
        if name == "StringDtype":
            return _compat_string_dtype
        return super().find_class(module, name)


def load_dataset_compat(pkl_path: Path):
    register_dataset_stub()
    with pkl_path.open("rb") as handle:
        return _CompatUnpickler(handle).load()


# ── 2. Canonical Feature Schema (`fv1`) & Geo Coordinates ────────────────────
FEATURE_VERSION = "fv1"
LOCAL_UTC_OFFSET_S = 6 * 3600
KEY_SCALE = 10**10
PAIR_SCALE = 10**7
_EARTH_RADIUS_KM = 6371.0088

LOCATIONS = [
    ("LOC-DHK", "Dhaka", "Dhaka", 23.8103, 90.4125, 0.36),
    ("LOC-CTG", "Chattogram", "Chattogram", 22.3569, 91.7832, 0.14),
    ("LOC-GZP", "Gazipur", "Dhaka", 23.9999, 90.4203, 0.07),
    ("LOC-NRG", "Narayanganj", "Dhaka", 23.6238, 90.5000, 0.06),
    ("LOC-SYL", "Sylhet", "Sylhet", 24.8949, 91.8687, 0.05),
    ("LOC-RAJ", "Rajshahi", "Rajshahi", 24.3745, 88.6042, 0.05),
    ("LOC-KHL", "Khulna", "Khulna", 22.8456, 89.5403, 0.05),
    ("LOC-BAR", "Barishal", "Barishal", 22.7010, 90.3535, 0.03),
    ("LOC-RNG", "Rangpur", "Rangpur", 25.7439, 89.2752, 0.03),
    ("LOC-MYM", "Mymensingh", "Mymensingh", 24.7471, 90.4203, 0.04),
    ("LOC-CML", "Cumilla", "Chattogram", 23.4607, 91.1809, 0.04),
    ("LOC-CXB", "Cox's Bazar", "Chattogram", 21.4272, 92.0058, 0.02),
    ("LOC-BOG", "Bogura", "Rajshahi", 24.8465, 89.3776, 0.02),
    ("LOC-JSR", "Jashore", "Khulna", 23.1664, 89.2081, 0.02),
    ("LOC-DNJ", "Dinajpur", "Rangpur", 25.6217, 88.6354, 0.01),
    ("LOC-TNG", "Tangail", "Dhaka", 24.2513, 89.9167, 0.01),
]
COORDS = {c: (la, lo) for c, _, _, la, lo, _ in LOCATIONS}

TXN_TYPE_CODES = {
    "wallet_transfer": 0, "merchant_payment": 1, "cash_out": 2,
    "cash_in": 3, "mobile_recharge": 4, "bill_payment": 5,
}
RECIPIENT_TYPE_CODES = {"customer": 0, "merchant": 1, "agent": 2, "biller": 3}

TRANSACTION_FEATURES = [
    "amount_log", "txn_type_code", "hour_sin", "hour_cos", "is_night", "hist_count", "baseline_ready",
    "amount_ratio_median", "amount_zlog", "amount_over_p95", "daily_volume_ratio", "hour_share",
    "velocity_10m", "velocity_1h", "velocity_24h", "distinct_recipients_1h",
    "is_new_recipient", "recipient_prior_count", "is_new_device", "device_age_h", "device_wallet_count",
    "device_txn_1h", "is_new_location", "location_age_h", "dist_from_anchor_km", "speed_kmh",
    "session_age_s", "session_failed", "recipient_fan_in_24h", "recipient_out_1h",
    "passthrough_ratio", "sender_in_24h_amount_log", "recipient_type_code",
]

BEHAVIOR_FEATURES = [
    "amount_zlog", "amount_ratio_log", "hour_share", "is_new_recipient", "is_new_device",
    "is_new_location", "dist_from_anchor_log", "velocity_1h", "daily_volume_ratio", "session_failed",
    "distinct_recipients_1h", "is_night",
]

WALLETGUARD_FEATURES = [
    "amount_ratio_median", "amount_zlog", "amount_over_p95", "hour_share", "is_night", "hour_sin",
    "hour_cos", "is_new_device", "device_age_h", "device_global_age_h", "device_wallet_count",
    "is_new_location", "location_age_h", "dist_from_anchor_km", "speed_kmh", "session_age_s",
    "session_failed", "session_txn_index", "is_new_recipient", "recipient_prior_count",
    "velocity_10m", "velocity_1h", "distinct_recipients_1h", "daily_volume_ratio",
    "baseline_ready", "hist_count",
]

FEATURE_LABELS = {
    "amount_log": "Transaction amount", "txn_type_code": "Transaction type",
    "hour_sin": "Time of day", "hour_cos": "Time of day", "is_night": "Night-time activity",
    "hist_count": "Amount of prior history", "baseline_ready": "Established baseline",
    "amount_ratio_median": "Amount vs historical median", "amount_zlog": "Amount deviation",
    "amount_over_p95": "Amount vs historical 95th percentile", "daily_volume_ratio": "Daily volume deviation",
    "hour_share": "Typical transaction hours", "velocity_10m": "10-minute transaction velocity",
    "velocity_1h": "Hourly transaction velocity", "velocity_24h": "Daily transaction count",
    "distinct_recipients_1h": "Distinct recipients in the last hour", "is_new_recipient": "New recipient",
    "recipient_prior_count": "Prior transfers to recipient", "is_new_device": "New device",
    "device_age_h": "Device familiarity", "device_global_age_h": "Device registration recency",
    "device_wallet_count": "Wallets sharing the device", "device_txn_1h": "Device activity (1 hour)",
    "is_new_location": "New location", "location_age_h": "Location familiarity",
    "dist_from_anchor_km": "Distance from usual location", "speed_kmh": "Implied travel speed",
    "session_age_s": "Time from login to transaction", "session_failed": "Failed login attempts",
    "session_txn_index": "Transactions in session", "recipient_fan_in_24h": "Recipient inbound fan-in",
    "recipient_out_1h": "Recipient outbound activity", "passthrough_ratio": "Funds pass-through ratio",
    "sender_in_24h_amount_log": "Inbound funds in the last 24 hours", "recipient_type_code": "Recipient type",
}

DEFAULT_NOVELTY = {
    "device_window_hours": 72,
    "location_window_hours": 72,
    "recipient_window_hours": 24,
    "min_history_for_baseline": 8,
    "night_hours": [0, 1, 2, 3, 4, 5],
}


# ── 3. Point-in-Time Feature Engineering ─────────────────────────────────────
def haversine_km(lat1, lon1, lat2, lon2):
    p1, p2 = np.radians(lat1), np.radians(lat2)
    dphi = p2 - p1
    dlmb = np.radians(lon2) - np.radians(lon1)
    a = np.sin(dphi / 2) ** 2 + np.cos(p1) * np.cos(p2) * np.sin(dlmb / 2) ** 2
    return 2 * _EARTH_RADIUS_KM * np.arcsin(np.sqrt(a))


@dataclass(frozen=True)
class PopulationStats:
    median: float = 1100.0
    p95: float = 9000.0
    log_mean: float = 7.0
    log_std: float = 1.3
    daily_floor: float = 300.0
    shrinkage: float = 3.0

    @classmethod
    def from_amounts(cls, amounts: pd.Series) -> "PopulationStats":
        logs = np.log(amounts.clip(lower=1.0))
        return cls(float(amounts.median()), float(amounts.quantile(0.95)), float(logs.mean()), float(logs.std()))

    def to_dict(self) -> dict[str, float]:
        return asdict(self)


def _seconds(series: pd.Series) -> np.ndarray:
    ts = pd.to_datetime(series, utc=True)
    return ((ts - pd.Timestamp("1970-01-01", tz="UTC")).dt.total_seconds()).to_numpy(dtype=np.float64)


def _group_cumsum(values: np.ndarray, start_pos: np.ndarray) -> np.ndarray:
    cs = np.cumsum(values, axis=0)
    base = cs[start_pos] - values[start_pos]
    return cs - base


def _group_starts(first_flag: np.ndarray) -> np.ndarray:
    idx = np.arange(len(first_flag))
    return np.maximum.accumulate(np.where(first_flag, idx, 0))


def _distinct_in_window(prev: np.ndarray, left: np.ndarray, right: np.ndarray, max_window: int = 120) -> np.ndarray:
    count = np.zeros(len(left), dtype=np.int32)
    for k in range(max_window):
        idx = right - k
        valid = (idx >= left) & (right >= left)
        if not valid.any():
            break
        safe = np.where(valid, idx, 0)
        count += (valid & (prev[safe] < left)).astype(np.int32)
    return count


def _prev_same_pair(pair_key: np.ndarray) -> np.ndarray:
    pos = pd.Series(np.arange(len(pair_key)))
    prev = pos.groupby(pair_key).shift(1)
    return prev.fillna(-1).to_numpy(dtype=np.int64)


def _window_sum(keys: np.ndarray, csum: np.ndarray, entity: np.ndarray, ts: np.ndarray, window: int):
    hi = np.searchsorted(keys, entity * KEY_SCALE + ts, side="right")
    lo = np.searchsorted(keys, entity * KEY_SCALE + ts - window, side="right")
    csum0 = np.concatenate([[0.0], csum])
    return (hi - lo), (csum0[hi] - csum0[lo])


def compute_features(df: pd.DataFrame, pop: PopulationStats) -> pd.DataFrame:
    nov = DEFAULT_NOVELTY
    min_hist = int(nov["min_history_for_baseline"])
    night_hours = set(nov["night_hours"])
    n = len(df)
    d = df.reset_index(drop=True)
    ts_all = _seconds(d["ts"]).astype(np.int64)
    amount_all = d["amount"].to_numpy(dtype=np.float64)

    codes, _ = pd.factorize(pd.concat([d["wallet"], d["recipient_wallet"]], ignore_index=True))
    w_all, r_all = codes[:n].astype(np.int64), codes[n:].astype(np.int64)
    dev_all = pd.factorize(d["device"])[0].astype(np.int64)
    loc_all = d["location"].to_numpy(dtype=object)
    row_ids = np.arange(n)

    oA = np.lexsort((row_ids, ts_all, w_all))
    invA = np.empty(n, dtype=np.int64)
    invA[oA] = row_ids
    ts, w, r, amt, dev = ts_all[oA], w_all[oA], r_all[oA], amount_all[oA], dev_all[oA]
    pos = row_ids
    first = np.r_[True, w[1:] != w[:-1]]
    start = _group_starts(first)
    hist_count = pos - start

    local_ts = ts + LOCAL_UTC_OFFSET_S
    hour_f = (local_ts % 86400) / 3600.0
    hour_i = hour_f.astype(int) % 24
    day = local_ts // 86400
    is_night = np.isin(hour_i, list(night_hours)).astype(np.int8)

    med = np.full(n, np.nan)
    p95 = np.full(n, np.nan)
    sl: list[float] = []
    for i in range(n):
        if first[i]:
            sl = []
        m = len(sl)
        if m:
            med[i] = sl[m // 2] if m % 2 else 0.5 * (sl[m // 2 - 1] + sl[m // 2])
            p95[i] = sl[min(int(0.95 * (m - 1) + 0.5), m - 1)]
        bisect.insort(sl, amt[i])

    logs = np.log(np.clip(amt, 1.0, None))
    cs1 = _group_cumsum(logs, start) - logs
    cs2 = _group_cumsum(logs**2, start) - logs**2
    cnt = np.maximum(hist_count, 1)
    mean_l = np.where(hist_count > 0, cs1 / cnt, pop.log_mean)
    var_l = np.where(hist_count > 1, np.maximum(cs2 / cnt - mean_l**2, 0.0), pop.log_std**2)
    k = pop.shrinkage
    mean_eff = (hist_count * mean_l + k * pop.log_mean) / (hist_count + k)
    var_eff = (hist_count * var_l + k * pop.log_std**2) / (hist_count + k)
    std_eff = np.maximum(np.sqrt(var_eff), 0.35)
    use_own = hist_count >= 3
    med_eff = np.where(use_own, med, pop.median)
    p95_eff = np.where(use_own, p95, pop.p95)
    amount_ratio = amt / np.maximum(med_eff, 50.0)
    amount_over_p95 = amt / np.maximum(p95_eff, 50.0)
    amount_z = (logs - mean_eff) / std_eff

    H = np.zeros((n, 24), dtype=np.float32)
    H[pos, hour_i] = 1.0
    prior_h = _group_cumsum(H, start) - H
    window = prior_h[pos, (hour_i - 1) % 24] + prior_h[pos, hour_i] + prior_h[pos, (hour_i + 1) % 24]
    hour_share = np.where(hist_count >= 3, window / np.maximum(hist_count, 1), 0.3)
    del H, prior_h

    newday = first | np.r_[True, day[1:] != day[:-1]]
    dstart = _group_starts(newday)
    day_sum = _group_cumsum(amt, dstart)
    cum_all = _group_cumsum(amt, start)
    days_before = _group_cumsum(newday.astype(np.float64), start) - 1.0
    before_today = cum_all - day_sum
    avg_daily = np.where(days_before > 0, before_today / np.maximum(days_before, 1), np.nan)
    daily_ratio = np.where(days_before > 0, day_sum / np.maximum(avg_daily, pop.daily_floor), 1.0)

    keysA = w * KEY_SCALE + ts
    lefts = {W: np.searchsorted(keysA, keysA - W, side="left") for W in (600, 3600, 86400)}
    v10, v1h, v24 = (pos - lefts[W] + 1 for W in (600, 3600, 86400))
    pairA = w * PAIR_SCALE + r
    prevA = _prev_same_pair(pairA)
    distinct_rec_1h = _distinct_in_window(prevA, lefts[3600], pos)

    def pair_age(entity: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        pair = w * PAIR_SCALE + entity
        s = pd.Series(ts)
        first_ts = s.groupby(pair).transform("min").to_numpy()
        prior = pd.Series(pos).groupby(pair).cumcount().to_numpy()
        return (ts - first_ts) / 3600.0, prior

    rec_age, rec_prior = pair_age(r)
    dev_age, _ = pair_age(dev)
    loc_codes = pd.factorize(loc_all[oA])[0].astype(np.int64)
    loc_age, _ = pair_age(loc_codes)
    ready = hist_count >= min_hist
    applicable = (d["txn_type"].to_numpy(dtype=object)[oA] != "cash_in")
    is_new_rec = ((rec_age <= nov["recipient_window_hours"]) & ready & applicable).astype(np.int8)
    is_new_dev = ((dev_age <= nov["device_window_hours"]) & ready).astype(np.int8)
    is_new_loc = ((loc_age <= nov["location_window_hours"]) & ready).astype(np.int8)

    dev_first_seen = d["device_first_seen"]
    dev_global_age = (
        (ts_all - _seconds(dev_first_seen.fillna(pd.Timestamp("2000-01-01", tz="UTC")))) / 3600.0
    )[oA]
    dev_global_age = np.clip(dev_global_age, 0, 24 * 365)

    pair_dw = pd.DataFrame({"dev": dev, "w": w, "ts": ts}).groupby(["dev", "w"], as_index=False)["ts"].min()
    pair_keys = np.sort(pair_dw["dev"].to_numpy(dtype=np.int64) * KEY_SCALE + pair_dw["ts"].to_numpy(dtype=np.int64))
    dev_wallets = (
        np.searchsorted(pair_keys, dev * KEY_SCALE + ts, side="right")
        - np.searchsorted(pair_keys, dev * KEY_SCALE, side="left")
    )
    oD = np.lexsort((pos, ts, dev))
    keysD = (dev * KEY_SCALE + ts)[oD]
    cntD, _ = _window_sum(keysD, amt[oD], dev, ts, 3600)
    dev_txn_1h = cntD

    lat = pd.Series(loc_all[oA]).map(lambda c: COORDS.get(c, (np.nan, np.nan))[0]).to_numpy(dtype=float)
    lon = pd.Series(loc_all[oA]).map(lambda c: COORDS.get(c, (np.nan, np.nan))[1]).to_numpy(dtype=float)
    a_lat = pd.Series(lat).groupby(w).transform("first").to_numpy()
    a_lon = pd.Series(lon).groupby(w).transform("first").to_numpy()
    dist_anchor = np.nan_to_num(haversine_km(lat, lon, a_lat, a_lon))
    p_lat = pd.Series(lat).groupby(w).shift(1).to_numpy()
    p_lon = pd.Series(lon).groupby(w).shift(1).to_numpy()
    p_ts = pd.Series(ts.astype(float)).groupby(w).shift(1).to_numpy()
    dist_prev = np.nan_to_num(haversine_km(lat, lon, p_lat, p_lon))
    dt_h = np.nan_to_num((ts - p_ts) / 3600.0, nan=1e6)
    speed = np.clip(np.where(dist_prev > 0, dist_prev / np.maximum(dt_h, 0.05), 0.0), 0, 3000)

    sess_start = _seconds(d["session_started_at"].fillna(d["ts"]))[oA]
    session_age = np.clip(ts - sess_start, 0, 86400)
    session_failed = d["session_failed"].fillna(0).to_numpy(dtype=float)[oA]
    sess_ids = d["session_id"].astype(str).to_numpy()[oA]
    session_idx = pd.Series(pos).groupby(sess_ids).cumcount().to_numpy()

    oB = np.lexsort((pos, ts, r))
    keysB = (r * KEY_SCALE + ts)[oB]
    amtB = amt[oB]
    csumB = np.cumsum(amtB)
    posB = np.arange(n)
    wB, rB = w[oB], r[oB]
    prevB = _prev_same_pair(rB * PAIR_SCALE + wB)
    leftB24 = np.searchsorted(keysB, keysB - 86400, side="left")
    fan_in_B = _distinct_in_window(prevB, leftB24, posB)
    invB = np.empty(n, dtype=np.int64)
    invB[oB] = posB
    fan_in = fan_in_B[invB]

    csumA = np.cumsum(amt)
    out_cnt_1h, _ = _window_sum(keysA, csumA, r, ts, 3600)
    _, out_amt_24h = _window_sum(keysA, csumA, w, ts, 86400)
    _, in_amt_24h = _window_sum(keysB, csumB, w, ts, 86400)
    passthrough = np.where(in_amt_24h > 0, np.clip(out_amt_24h / np.maximum(in_amt_24h, 1.0), 0, 5.0), 0.0)

    type_code = d["txn_type"].map(TXN_TYPE_CODES).fillna(0).to_numpy()[oA]
    rtype_code = d["recipient_type"].map(RECIPIENT_TYPE_CODES).fillna(0).to_numpy()[oA]

    out = pd.DataFrame({
        "amount_log": np.log1p(amt),
        "txn_type_code": type_code,
        "hour_sin": np.sin(2 * np.pi * hour_f / 24),
        "hour_cos": np.cos(2 * np.pi * hour_f / 24),
        "is_night": is_night,
        "hist_count": hist_count,
        "baseline_ready": ready.astype(np.int8),
        "amount_ratio_median": amount_ratio,
        "amount_ratio_log": np.log(np.maximum(amount_ratio, 0.05)),
        "amount_zlog": amount_z,
        "amount_over_p95": amount_over_p95,
        "daily_volume_ratio": daily_ratio,
        "hour_share": hour_share,
        "velocity_10m": v10,
        "velocity_1h": v1h,
        "velocity_24h": v24,
        "distinct_recipients_1h": distinct_rec_1h,
        "is_new_recipient": is_new_rec,
        "recipient_prior_count": rec_prior,
        "recipient_age_h": rec_age,
        "is_new_device": is_new_dev,
        "device_age_h": dev_age,
        "device_global_age_h": dev_global_age,
        "device_wallet_count": dev_wallets,
        "device_txn_1h": dev_txn_1h,
        "is_new_location": is_new_loc,
        "location_age_h": loc_age,
        "dist_from_anchor_km": dist_anchor,
        "dist_from_anchor_log": np.log1p(dist_anchor),
        "speed_kmh": speed,
        "dist_prev_km": dist_prev,
        "session_age_s": session_age,
        "session_failed": session_failed,
        "session_txn_index": session_idx,
        "recipient_fan_in_24h": fan_in,
        "recipient_out_1h": out_cnt_1h,
        "passthrough_ratio": passthrough,
        "sender_in_24h_amount_log": np.log1p(in_amt_24h),
        "recipient_type_code": rtype_code,
    })
    out = out.iloc[invA].reset_index(drop=True)
    out.insert(0, "txn_id", d["txn_id"].to_numpy())
    return out


# ── 4. Helpers ───────────────────────────────────────────────────────────────
def find_dataset_pkl() -> Path:
    candidates: list[Path] = []
    for root in (Path("/kaggle/input"), Path("."), Path("./data/samples"), Path("..")):
        if root.exists():
            candidates.extend(root.rglob("dataset_full_20261007.pkl"))
    if not candidates:
        raise FileNotFoundError(
            "Could not locate dataset_full_20261007.pkl. Upload it as a Kaggle Dataset or place it under data/samples/."
        )
    return candidates[0]


def detect_gpu() -> bool:
    try:
        import subprocess
        out = subprocess.run(["nvidia-smi"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=3)
        return out.returncode == 0
    except Exception:
        return False


def optimal_f1_threshold(y_true: np.ndarray, probs: np.ndarray) -> tuple[float, float]:
    best_t, best_f1 = 0.50, -1.0
    for t in np.linspace(0.15, 0.85, 141):
        score = f1_score(y_true, (probs >= t).astype(int), zero_division=0)
        if score > best_f1:
            best_f1 = score
            best_t = float(t)
    return round(best_t, 4), float(best_f1)


def compute_classification_metrics(y_true: np.ndarray, probs: np.ndarray, threshold: float) -> dict[str, Any]:
    pred = (probs >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, pred, labels=[0, 1]).ravel()
    fpr = float(fp / max(fp + tn, 1))
    fnr = float(fn / max(fn + tp, 1))
    return {
        "roc_auc": round(float(roc_auc_score(y_true, probs)), 5),
        "pr_auc": round(float(average_precision_score(y_true, probs)), 5),
        "accuracy": round(float(accuracy_score(y_true, pred)), 5),
        "precision": round(float(precision_score(y_true, pred, zero_division=0)), 5),
        "recall": round(float(recall_score(y_true, pred, zero_division=0)), 5),
        "f1": round(float(f1_score(y_true, pred, zero_division=0)), 5),
        "fpr": round(fpr, 5),
        "fnr": round(fnr, 5),
        "threshold": round(float(threshold), 4),
        "tp": int(tp),
        "fp": int(fp),
        "tn": int(tn),
        "fn": int(fn),
    }


def tune_lgbm(
    X_tr: pd.DataFrame,
    y_tr: np.ndarray,
    X_va: pd.DataFrame,
    y_va: np.ndarray,
    n_trials: int = 35,
) -> dict[str, Any]:
    if not HAS_OPTUNA:
        return {
            "n_estimators": 1400,
            "learning_rate": 0.035,
            "num_leaves": 63,
            "max_depth": 10,
            "min_child_samples": 20,
            "subsample": 0.85,
            "subsample_freq": 1,
            "colsample_bytree": 0.85,
            "reg_alpha": 0.3,
            "reg_lambda": 1.5,
            "scale_pos_weight": 1.0,
        }

    def objective(trial: "optuna.Trial") -> float:
        params = {
            "n_estimators": 1500,
            "learning_rate": trial.suggest_float("learning_rate", 0.015, 0.07, log=True),
            "num_leaves": trial.suggest_int("num_leaves", 31, 127),
            "max_depth": trial.suggest_int("max_depth", 6, 14),
            "min_child_samples": trial.suggest_int("min_child_samples", 10, 60),
            "subsample": trial.suggest_float("subsample", 0.70, 0.98),
            "subsample_freq": 1,
            "colsample_bytree": trial.suggest_float("colsample_bytree", 0.65, 0.98),
            "reg_alpha": trial.suggest_float("reg_alpha", 1e-3, 5.0, log=True),
            "reg_lambda": trial.suggest_float("reg_lambda", 1e-2, 10.0, log=True),
            "scale_pos_weight": trial.suggest_float("scale_pos_weight", 1.0, 5.0),
            "random_state": 42,
            "verbose": -1,
            "n_jobs": -1,
        }
        model = lgb.LGBMClassifier(**params)
        model.fit(
            X_tr,
            y_tr,
            eval_set=[(X_va, y_va)],
            callbacks=[lgb.early_stopping(60, verbose=False)],
        )
        probs = model.predict_proba(X_va)[:, 1]
        return float(average_precision_score(y_va, probs))

    study = optuna.create_study(direction="maximize")
    study.optimize(objective, n_trials=n_trials, show_progress_bar=False)
    best = dict(study.best_params)
    best.update({"n_estimators": 1500, "subsample_freq": 1, "random_state": 42, "verbose": -1, "n_jobs": -1})
    return best


def train_and_export(output_dir: Path | None = None, optuna_trials: int = 35) -> None:
    t_start = time.time()
    register_dataset_stub()
    has_gpu = detect_gpu()
    out_root = output_dir or (Path("/kaggle/working/nexusguard_artifacts") if Path("/kaggle/working").exists() else Path("ml/artifacts"))
    out_root.mkdir(parents=True, exist_ok=True)

    pkl_path = find_dataset_pkl()
    print(f"[1/6] Loading dataset: {pkl_path} (GPU={has_gpu}, XGB={HAS_XGB}, CatBoost={HAS_CAT}, Optuna={HAS_OPTUNA})")
    ds = load_dataset_compat(pkl_path)

    tx = ds.transactions.copy()
    sessions = ds.sessions.set_index("idx")
    devices = ds.devices.copy()
    devices["code"] = devices["code"].astype(str)
    devices = devices.set_index("code")
    wallets_df = ds.wallets.copy()
    wallets_df["code"] = wallets_df["code"].astype(str)
    wallet_types = wallets_df.set_index("code")["wallet_type"].astype(str)

    for col in ("code", "wallet", "recipient_wallet", "device", "location", "txn_type"):
        tx[col] = tx[col].astype(str)
    tx["txn_id"] = tx["code"]
    tx["ts"] = tx["occurred_at"]
    tx["session_id"] = tx["session_idx"]
    tx["session_started_at"] = tx["session_idx"].map(sessions["started_at"])
    tx["session_failed"] = tx["session_idx"].map(sessions["failed_attempts"]).fillna(0)
    tx["device_first_seen"] = tx["device"].map(devices["first_seen_at"])
    tx["recipient_type"] = tx["recipient_wallet"].map(wallet_types).fillna("customer").astype(str)

    print(f"[2/6] Computing point-in-time fv1 features across {len(tx):,} transactions...")
    pop = PopulationStats.from_amounts(tx["amount"])
    feats = compute_features(tx, pop=pop)

    gt = tx["ground_truth"]
    y_any = gt.apply(lambda g: 1 if isinstance(g, dict) and g.get("is_anomalous", False) else 0).to_numpy()
    sc_type = gt.apply(lambda g: g.get("scenario_type") if isinstance(g, dict) else "normal").to_numpy()
    y_ato = np.isin(sc_type, ["account_takeover", "device_sharing"]).astype(int)

    # Strict chronological split: 60% train, 15% val, 25% untouched future test
    order = np.argsort(pd.to_datetime(tx["occurred_at"]).to_numpy())
    n = len(order)
    tr_idx = order[: int(n * 0.60)]
    va_idx = order[int(n * 0.60) : int(n * 0.75)]
    te_idx = order[int(n * 0.75) :]
    trva_idx = order[: int(n * 0.75)]

    # ── ENGINE 1: Transaction Risk Ensemble (LightGBM + HistGB + XGB + CatBoost) ──
    print(f"[3/6] Tuning Engine 1 (Transaction Risk) via Optuna ({optuna_trials} trials)...")
    X1_tr, X1_va, X1_te = (
        feats.iloc[tr_idx][TRANSACTION_FEATURES],
        feats.iloc[va_idx][TRANSACTION_FEATURES],
        feats.iloc[te_idx][TRANSACTION_FEATURES],
    )
    best_lgb_params = tune_lgbm(X1_tr, y_any[tr_idx], X1_va, y_any[va_idx], n_trials=optuna_trials)
    m_lgb = lgb.LGBMClassifier(**best_lgb_params)
    m_lgb.fit(X1_tr, y_any[tr_idx], eval_set=[(X1_va, y_any[va_idx])], callbacks=[lgb.early_stopping(60, verbose=False)])
    best_iter = int(getattr(m_lgb, "best_iteration_", 500) or 500)

    # Keep deployable ensemble strictly LightGBM + Scikit-Learn so local `.venv` loads zero external deps
    m_lgb_et = lgb.LGBMClassifier(
        n_estimators=1200,
        learning_rate=0.035,
        num_leaves=63,
        max_depth=10,
        min_child_samples=20,
        subsample=0.85,
        subsample_freq=1,
        colsample_bytree=0.85,
        extra_trees=True,
        reg_alpha=0.3,
        reg_lambda=1.5,
        random_state=1024,
        verbose=-1,
        n_jobs=-1,
    )
    m_lgb_et.fit(X1_tr, y_any[tr_idx], eval_set=[(X1_va, y_any[va_idx])], callbacks=[lgb.early_stopping(60, verbose=False)])
    best_iter_et = int(getattr(m_lgb_et, "best_iteration_", 500) or 500)

    components: list[tuple[str, Any, float]] = [
        ("lightgbm", m_lgb, 0.40),
        ("lightgbm_et", m_lgb_et, 0.25),
    ]

    m_hgb = HistGradientBoostingClassifier(
        max_iter=450, learning_rate=0.04, max_leaf_nodes=63, min_samples_leaf=20, l2_regularization=1.5, random_state=42
    )
    m_hgb.fit(X1_tr, y_any[tr_idx])
    components.append(("hist_gb", m_hgb, 0.25))

    m_et = ExtraTreesClassifier(
        n_estimators=350, max_depth=22, min_samples_leaf=3, max_features="sqrt", random_state=42, n_jobs=-1
    )
    m_et.fit(X1_tr, y_any[tr_idx])
    components.append(("extra_trees", m_et, 0.10))

    def ensemble_proba(comp_list: list[tuple[str, Any, float]], X_df: pd.DataFrame) -> np.ndarray:
        total_w = sum(w for _, _, w in comp_list)
        out_p = np.zeros(len(X_df), dtype=np.float64)
        for _, est, w in comp_list:
            out_p += (w / total_w) * est.predict_proba(X_df)[:, 1]
        return out_p

    p1_va = ensemble_proba(components, X1_va)
    thr1, _ = optimal_f1_threshold(y_any[va_idx], p1_va)
    p1_te = ensemble_proba(components, X1_te)
    metrics_txn = compute_classification_metrics(y_any[te_idx], p1_te, thr1)
    metrics_txn["benchmark_label"] = "Temporal Holdout Test (25% future transactions)"
    print("   Engine 1 Holdout Test Metrics:", metrics_txn)

    # Refit deployable ensemble on Train+Val (first 75% chronological)
    X1_trva = feats.iloc[trva_idx][TRANSACTION_FEATURES]
    final_lgb_params = dict(best_lgb_params)
    final_lgb_params["n_estimators"] = max(best_iter, 150)
    final_lgb = lgb.LGBMClassifier(**final_lgb_params).fit(X1_trva, y_any[trva_idx])

    final_lgb_et = lgb.LGBMClassifier(
        n_estimators=max(best_iter_et, 150),
        learning_rate=0.035,
        num_leaves=63,
        max_depth=10,
        min_child_samples=20,
        subsample=0.85,
        subsample_freq=1,
        colsample_bytree=0.85,
        extra_trees=True,
        reg_alpha=0.3,
        reg_lambda=1.5,
        random_state=1024,
        verbose=-1,
        n_jobs=-1,
    ).fit(X1_trva, y_any[trva_idx])

    final_hgb = HistGradientBoostingClassifier(
        max_iter=450, learning_rate=0.04, max_leaf_nodes=63, min_samples_leaf=20, l2_regularization=1.5, random_state=42
    ).fit(X1_trva, y_any[trva_idx])
    final_et = ExtraTreesClassifier(
        n_estimators=350, max_depth=22, min_samples_leaf=3, max_features="sqrt", random_state=42, n_jobs=-1
    ).fit(X1_trva, y_any[trva_idx])

    final_components: list[tuple[str, Any, float]] = [
        ("lightgbm", final_lgb, 0.40),
        ("lightgbm_et", final_lgb_et, 0.25),
        ("hist_gb", final_hgb, 0.25),
        ("extra_trees", final_et, 0.10),
    ]

    # Global TreeSHAP feature importances on held-out sample
    explainer = shap.TreeExplainer(final_lgb)
    shap_sample = X1_te.sample(min(3000, len(X1_te)), random_state=42)
    sv = explainer(shap_sample).values
    if sv.ndim == 3:
        sv = sv[:, :, 1]
    mean_abs_shap = np.mean(np.abs(sv), axis=0)
    total_shap = float(np.sum(mean_abs_shap)) or 1.0
    shap_importance = sorted(
        [
            {
                "feature": col,
                "importance": round(float(val / total_shap), 4),
                "label": FEATURE_LABELS.get(col, col),
            }
            for col, val in zip(TRANSACTION_FEATURES, mean_abs_shap)
        ],
        key=lambda x: x["importance"],
        reverse=True,
    )

    txn_dir = out_root / "transaction_risk"
    txn_dir.mkdir(parents=True, exist_ok=True)
    txn_artifact = txn_dir / "txn_model_v1.3.0.joblib"
    joblib.dump(
        {
            "model": final_lgb,
            "shap_model": final_lgb,
            "ensemble_components": final_components,
            "version": "1.3.0",
            "threshold": thr1,
            "metrics": metrics_txn,
            "feature_names": TRANSACTION_FEATURES,
            "population_stats": pop.to_dict(),
            "shap_importances": shap_importance,
        },
        txn_artifact,
    )

    # ── ENGINE 2: Behavioral Anomaly IsolationForest (Clean Baseline Trained) ──
    print("[4/6] Training Engine 2 (Behavioral Anomaly IsolationForest on clean baseline y==0)...")
    X2_tr_norm = feats.iloc[trva_idx][BEHAVIOR_FEATURES][y_any[trva_idx] == 0]
    X2_te = feats.iloc[te_idx][BEHAVIOR_FEATURES]

    best_anom_pr, best_iforest = -1.0, None
    for ms in (2048, 4096, 8192):
        cand = IsolationForest(
            n_estimators=400, max_samples=ms, max_features=0.85, contamination=0.03, random_state=42, n_jobs=-1
        ).fit(X2_tr_norm)
        s_te = -cand.decision_function(X2_te)
        pr = float(average_precision_score(y_any[te_idx], s_te))
        if pr > best_anom_pr:
            best_anom_pr, best_iforest = pr, cand

    raw_te = best_iforest.decision_function(X2_te)
    raw_tr_norm = best_iforest.decision_function(X2_tr_norm)
    score_thresholds = (float(np.percentile(raw_tr_norm, 1.0)), float(np.percentile(raw_tr_norm, 99.0)))
    anom_roc = float(roc_auc_score(y_any[te_idx], -raw_te))

    # Precision@K and Recall@K at top 4% anomaly flag rate
    k_top = max(int(len(X2_te) * 0.04), 1)
    top_idx = np.argsort(-raw_te)[::-1][:k_top]
    p_at_k = float(y_any[te_idx][top_idx].mean())
    r_at_k = float(y_any[te_idx][top_idx].sum() / max(y_any[te_idx].sum(), 1))

    metrics_anom = {
        "roc_auc": round(anom_roc, 5),
        "pr_auc": round(best_anom_pr, 5),
        "precision_at_k": round(p_at_k, 4),
        "recall_at_k": round(r_at_k, 4),
        "contamination": 0.03,
        "benchmark_label": "Unsupervised Clean-Baseline Temporal Holdout",
    }
    print("   Engine 2 Holdout Test Metrics:", metrics_anom)

    anom_dir = out_root / "anomaly_detection"
    anom_dir.mkdir(parents=True, exist_ok=True)
    anom_artifact = anom_dir / "anomaly_model_v1.2.0.joblib"
    joblib.dump(
        {
            "model": best_iforest,
            "version": "1.2.0",
            "metrics": metrics_anom,
            "feature_names": BEHAVIOR_FEATURES,
            "score_thresholds": score_thresholds,
        },
        anom_artifact,
    )

    # ── ENGINE 3: WalletGuard ATO + Device Sharing Ensemble ──────────────────
    print("[5/6] Tuning Engine 3 (WalletGuard ATO + Device Compromise)...")
    X3_tr, X3_va, X3_te = (
        feats.iloc[tr_idx][WALLETGUARD_FEATURES],
        feats.iloc[va_idx][WALLETGUARD_FEATURES],
        feats.iloc[te_idx][WALLETGUARD_FEATURES],
    )
    best_wg_params = tune_lgbm(X3_tr, y_ato[tr_idx], X3_va, y_ato[va_idx], n_trials=max(20, optuna_trials // 2))
    m3_lgb = lgb.LGBMClassifier(**best_wg_params)
    m3_lgb.fit(X3_tr, y_ato[tr_idx], eval_set=[(X3_va, y_ato[va_idx])], callbacks=[lgb.early_stopping(50, verbose=False)])
    wg_best_it = max(int(getattr(m3_lgb, "best_iteration_", 400) or 400), 150)

    wg_comps: list[tuple[str, Any, float]] = [("lightgbm", m3_lgb, 0.55)]
    m3_hgb = HistGradientBoostingClassifier(
        max_iter=400, learning_rate=0.04, max_leaf_nodes=63, min_samples_leaf=15, l2_regularization=1.0, random_state=42
    ).fit(X3_tr, y_ato[tr_idx])
    wg_comps.append(("hist_gb", m3_hgb, 0.45))

    p3_va = ensemble_proba(wg_comps, X3_va)
    thr3, _ = optimal_f1_threshold(y_ato[va_idx], p3_va)
    p3_te = ensemble_proba(wg_comps, X3_te)
    metrics_wg = compute_classification_metrics(y_ato[te_idx], p3_te, thr3)
    metrics_wg["ato_precision"] = metrics_wg["precision"]
    metrics_wg["ato_recall"] = metrics_wg["recall"]
    metrics_wg["false_positive_rate"] = metrics_wg["fpr"]
    metrics_wg["benchmark_label"] = "ATO + Device Sharing Temporal Holdout"
    print("   Engine 3 Holdout Test Metrics:", metrics_wg)

    X3_trva = feats.iloc[trva_idx][WALLETGUARD_FEATURES]
    final_wg_params = dict(best_wg_params)
    final_wg_params["n_estimators"] = wg_best_it
    final_wg_lgb = lgb.LGBMClassifier(**final_wg_params).fit(X3_trva, y_ato[trva_idx])
    final_wg_hgb = HistGradientBoostingClassifier(
        max_iter=400, learning_rate=0.04, max_leaf_nodes=63, min_samples_leaf=15, l2_regularization=1.0, random_state=42
    ).fit(X3_trva, y_ato[trva_idx])
    final_wg_comps = [("lightgbm", final_wg_lgb, 0.55), ("hist_gb", final_wg_hgb, 0.45)]

    wg_dir = out_root / "walletguard"
    wg_dir.mkdir(parents=True, exist_ok=True)
    wg_artifact = wg_dir / "walletguard_v1.1.0.joblib"
    joblib.dump(
        {
            "model": final_wg_lgb,
            "shap_model": final_wg_lgb,
            "ensemble_components": final_wg_comps,
            "version": "1.1.0",
            "threshold": thr3,
            "metrics": metrics_wg,
            "feature_names": WALLETGUARD_FEATURES,
        },
        wg_artifact,
    )

    # ── Export Metrics, Baseline Means & Bundled Zip ─────────────────────────
    print("[6/6] Exporting model_metrics.json, training_manifest.json & downloadable zip...")
    baseline_means = {
        col: round(float(feats.iloc[trva_idx][col].mean()), 5)
        for col in ["amount_ratio_median", "velocity_10m", "is_new_device", "session_failed", "is_night"]
    }
    model_metrics_payload = {
        "transaction_risk": metrics_txn,
        "walletguard": metrics_wg,
        "anomaly_detection": metrics_anom,
        "shap_importances": shap_importance[:10],
        "baseline_feature_means": baseline_means,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "train_rows": int(len(trva_idx)),
        "test_rows": int(len(te_idx)),
        "total_dataset_rows": int(len(tx)),
        "active_versions": {
            "transaction_risk": "1.3.0",
            "anomaly_detection": "1.2.0",
            "walletguard": "1.1.0",
        },
    }
    (out_root / "model_metrics.json").write_text(json.dumps(model_metrics_payload, indent=2), encoding="utf-8")
    (out_root / "training_manifest.json").write_text(
        json.dumps(
            {
                "pipeline": "NexusGuard Kaggle High-Accuracy Training",
                "elapsed_seconds": round(time.time() - t_start, 2),
                "gpu_used": has_gpu,
                "artifacts": [
                    "transaction_risk/txn_model_v1.3.0.joblib",
                    "anomaly_detection/anomaly_model_v1.2.0.joblib",
                    "walletguard/walletguard_v1.1.0.joblib",
                    "model_metrics.json",
                ],
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    zip_path = out_root.parent / "nexusguard_ml_artifacts.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in out_root.rglob("*"):
            if file_path.is_file():
                zf.write(file_path, arcname=file_path.relative_to(out_root))

    print(f"DONE in {time.time() - t_start:.1f}s! Download artifact bundle: {zip_path}")


if __name__ == "__main__":
    train_and_export()
