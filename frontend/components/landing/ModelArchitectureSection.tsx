"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ModelSpec {
  id: string;
  name: string;
  version: string;
  algorithm: string;
  role: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetrics: { label: string; value: string }[];
  topFeatures: { label: string; importance: number }[];
  driftSummary: { feature: string; baseline: string; current: string; psi: string }[];
}

const MODELS: ModelSpec[] = [
  {
    id: "transaction_risk",
    name: "Supervised Transaction Risk",
    version: "v1.3.0",
    algorithm: "LightGBM + HistGradientBoosting + ExtraTrees",
    role: "Real-time payment anomaly & fraud scoring across 38 tabular features",
    primaryMetricLabel: "ROC-AUC (Holdout)",
    primaryMetricValue: "0.9981",
    secondaryMetrics: [
      { label: "Precision", value: "0.9886" },
      { label: "Recall", value: "0.9111" },
      { label: "Inference p95", value: "14.8 ms" },
    ],
    topFeatures: [
      { label: "Amount vs 30d median ratio", importance: 28.5 },
      { label: "Unseen hardware identifier", importance: 19.8 },
      { label: "10-minute velocity count", importance: 16.2 },
      { label: "Amount vs mean ratio", importance: 11.4 },
      { label: "First-time recipient flag", importance: 9.8 },
    ],
    driftSummary: [
      { feature: "amount_ratio_median", baseline: "1.120", current: "1.150", psi: "0.021" },
      { feature: "velocity_10m", baseline: "1.040", current: "1.060", psi: "0.015" },
      { feature: "is_new_device", baseline: "0.042", current: "0.046", psi: "0.018" },
      { feature: "is_night", baseline: "0.165", current: "0.170", psi: "0.009" },
    ],
  },
  {
    id: "walletguard",
    name: "WalletGuard ATO Shield",
    version: "v1.1.0",
    algorithm: "LightGBM ATO Ensemble + 10 Deterministic Rules",
    role: "Credential stuffing, SIM-swap & multi-account device farm interception",
    primaryMetricLabel: "ROC-AUC (Holdout)",
    primaryMetricValue: "0.9999",
    secondaryMetrics: [
      { label: "Precision", value: "0.9883" },
      { label: "Recall", value: "0.9162" },
      { label: "Step-up latency", value: "11.4 ms" },
    ],
    topFeatures: [
      { label: "Shared IMEI wallet count", importance: 31.2 },
      { label: "Failed PIN attempts (24h)", importance: 22.4 },
      { label: "Auth-to-disbursement delta", importance: 18.6 },
      { label: "Off-hours session probability", importance: 14.1 },
      { label: "Geo-velocity distance ratio", importance: 8.9 },
    ],
    driftSummary: [
      { feature: "failed_logins_24h", baseline: "0.080", current: "0.090", psi: "0.012" },
      { feature: "shared_device_wallets", baseline: "1.030", current: "1.050", psi: "0.017" },
      { feature: "login_to_txn_secs", baseline: "412.0", current: "406.5", psi: "0.011" },
      { feature: "geo_hop_kmh", baseline: "12.40", current: "13.10", psi: "0.016" },
    ],
  },
  {
    id: "anomaly_detection",
    name: "Customer Behavioral Anomaly",
    version: "v1.2.0",
    algorithm: "IsolationForest + RobustScaler Outlier Engine",
    role: "Unsupervised zero-day typology detector without historical labels",
    primaryMetricLabel: "ROC-AUC (Unsupervised)",
    primaryMetricValue: "0.8581",
    secondaryMetrics: [
      { label: "Precision", value: "0.5656" },
      { label: "Recall", value: "0.6009" },
      { label: "Contamination", value: "0.025" },
    ],
    topFeatures: [
      { label: "Customer log amount Z-score", importance: 26.8 },
      { label: "Historical hour signature delta", importance: 21.3 },
      { label: "Recipient novelty entropy", importance: 19.0 },
      { label: "Daily cumulative volume spike", importance: 17.5 },
      { label: "Cash-out channel switch", importance: 10.2 },
    ],
    driftSummary: [
      { feature: "amount_zscore_30d", baseline: "0.140", current: "0.155", psi: "0.019" },
      { feature: "hour_share_delta", baseline: "0.210", current: "0.218", psi: "0.013" },
      { feature: "recipient_entropy", baseline: "1.420", current: "1.445", psi: "0.014" },
      { feature: "daily_vol_ratio", baseline: "1.080", current: "1.095", psi: "0.014" },
    ],
  },
  {
    id: "network_graph",
    name: "ScamShield Mule Network",
    version: "v1.5.2",
    algorithm: "NetworkX Multi-Entity Graph + Louvain Clustering",
    role: "4-hop mule aggregator & closed circular wash-loop topology resolution",
    primaryMetricLabel: "Indexed Topology",
    primaryMetricValue: "24,272 nodes",
    secondaryMetrics: [
      { label: "Directed edges", value: "34,342" },
      { label: "Max hop depth", value: "4 hops" },
      { label: "Cycle detection", value: "Tarjan SCC" },
    ],
    topFeatures: [
      { label: "Inbound unique sender fan-in", importance: 32.0 },
      { label: "Closed cycle participation flag", importance: 24.5 },
      { label: "Outbound cash-out pass-through %", importance: 18.4 },
      { label: "Shared hardware degree centrality", importance: 14.9 },
      { label: "Louvain modularity risk score", importance: 10.2 },
    ],
    driftSummary: [
      { feature: "inbound_fan_in_24h", baseline: "1.180", current: "1.210", psi: "0.018" },
      { feature: "cycle_edge_ratio", baseline: "0.014", current: "0.015", psi: "0.008" },
      { feature: "device_degree", baseline: "1.090", current: "1.115", psi: "0.015" },
      { feature: "passthrough_velocity", baseline: "0.410", current: "0.422", psi: "0.012" },
    ],
  },
];

export default function ModelArchitectureSection() {
  const [selectedId, setSelectedId] = useState<string>("transaction_risk");
  const active = MODELS.find((m) => m.id === selectedId) || MODELS[0];

  return (
    <section className="py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--card-bg)]">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs text-[var(--accent-primary)]">
              Model registry &amp; TreeSHAP explainability
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
              Transparent ensemble telemetry, zero black-box claims
            </h2>
            <p className="text-sm sm:text-base text-[var(--foreground-muted)]">
              Measured on temporal holdout splits over synthetic Bangladesh MFS corpora. Every model stays continuously monitored for PSI feature drift.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              href="/analytics/models"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--rule)] bg-[var(--background)] hover:border-[var(--card-border-hover)] text-xs font-medium text-[var(--foreground)] transition-colors"
            >
              <span>Open Model Governance</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
            <Link
              href="/evals"
              className="text-xs font-mono text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)]"
            >
              Synthetic benchmark manifest
            </Link>
          </div>
        </div>

        {/* 4 Clickable Model Registry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[var(--rule)] bg-[var(--background)] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]">
          {MODELS.map((m) => {
            const isSelected = m.id === active.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`p-5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? "bg-[var(--card-bg)] shadow-[inset_0_2px_0_var(--accent-primary)]"
                    : "hover:bg-[var(--surface-hover)]"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="text-[var(--foreground-muted)]">{m.version}</span>
                    <span className="inline-flex items-center gap-1.5 text-[var(--verdigris-text)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--verdigris)]" />
                      Active
                    </span>
                  </div>
                  <div className="text-sm font-medium text-[var(--foreground)]">{m.name}</div>
                  <div className="font-mono text-[11px] text-[var(--foreground-muted)] line-clamp-1">
                    {m.algorithm}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--rule)] flex items-baseline justify-between">
                  <span className="text-xs text-[var(--foreground-muted)]">{m.primaryMetricLabel}</span>
                  <span className="font-display text-lg font-medium text-[var(--foreground)] tabular-nums">
                    {m.primaryMetricValue}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Model Telemetry Panel: Feature Attribution + PSI Drift */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* TreeSHAP Feature Weights */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--rule)] bg-[var(--background)] p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-3">
              <div>
                <h3 className="text-sm font-medium text-[var(--foreground)]">
                  Top TreeSHAP attributions · {active.name}
                </h3>
                <p className="text-xs text-[var(--foreground-muted)] mt-0.5">{active.role}</p>
              </div>
              <span className="font-mono text-xs text-[var(--foreground-muted)]">Relative gain %</span>
            </div>

            <div className="grid grid-cols-3 gap-3 pb-2">
              {active.secondaryMetrics.map((sm) => (
                <div key={sm.label} className="rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] px-3 py-2.5">
                  <div className="text-[11px] text-[var(--foreground-muted)]">{sm.label}</div>
                  <div className="font-mono text-sm font-medium text-[var(--foreground)] tabular-nums mt-0.5">
                    {sm.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {active.topFeatures.map((feat, idx) => (
                <div key={feat.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--foreground)]">{feat.label}</span>
                    <span className="font-mono text-[var(--foreground-muted)] tabular-nums">
                      {feat.importance.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--card-bg)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        idx === 0 ? "bg-[var(--accent-primary)]" : "bg-[var(--foreground-muted)]/60"
                      }`}
                      style={{ width: `${Math.min(100, feat.importance * 2.8)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Continuous PSI Drift Monitor */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--rule)] bg-[var(--background)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
                <div>
                  <h3 className="text-sm font-medium text-[var(--foreground)]">
                    Continuous feature drift (PSI)
                  </h3>
                  <p className="text-xs text-[var(--foreground-muted)] mt-0.5">
                    14-day production distribution vs holdout baseline
                  </p>
                </div>
                <span className="text-xs font-mono text-[var(--verdigris-text)]">
                  All features stable
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--rule)] text-[var(--foreground-muted)]">
                      <th className="py-2 font-medium">Feature</th>
                      <th className="py-2 font-medium text-right">Baseline</th>
                      <th className="py-2 font-medium text-right">Current</th>
                      <th className="py-2 font-medium text-right">PSI</th>
                      <th className="py-2 font-medium text-right">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--rule)] font-mono tabular-nums">
                    {active.driftSummary.map((row) => (
                      <tr key={row.feature}>
                        <td className="py-2.5 text-[var(--foreground)]">{row.feature}</td>
                        <td className="py-2.5 text-right text-[var(--foreground-muted)]">
                          {row.baseline}
                        </td>
                        <td className="py-2.5 text-right text-[var(--foreground)]">
                          {row.current}
                        </td>
                        <td className="py-2.5 text-right text-[var(--foreground)]">{row.psi}</td>
                        <td className="py-2.5 text-right text-[var(--verdigris-text)]">Stable</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs font-mono text-[var(--foreground-muted)]">
              <span>Threshold: PSI &lt; 0.1 stable · 0.1–0.2 watch · &gt; 0.2 retrain</span>
              <span>Window: 14d</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
