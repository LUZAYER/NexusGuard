"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

const LATENCY_BENCHMARKS = [
  { load: "1k TPS", p95: 9.8, p50: 4.1 },
  { load: "2.5k TPS", p95: 11.2, p50: 4.6 },
  { load: "4k TPS", p95: 12.1, p50: 5.0 },
  { load: "6k TPS", p95: 13.4, p50: 5.5 },
  { load: "8k TPS", p95: 14.1, p50: 5.9 },
  { load: "10k TPS", p95: 14.8, p50: 6.4 },
];

const FEATURE_CATEGORIES = [
  { group: "Baseline deviation", weight: 32.4, color: "#F06449" },
  { group: "Device & session", weight: 24.8, color: "#F59E0B" },
  { group: "Temporal velocity", weight: 19.6, color: "#38BDF8" },
  { group: "Graph centrality", weight: 14.2, color: "#34D399" },
  { group: "Channel context", weight: 9.0, color: "#A78BFA" },
];

const MODEL_SPEC_ROWS = [
  {
    id: "risk-core",
    name: "Supervised Risk Core",
    algo: "LightGBM + HistGB + ExtraTrees",
    auc: "0.9981",
    aucPct: 99,
    precision: "0.9886",
    recall: "0.9111",
    latency: "14.8 ms",
    psi: "0.021",
    accent: "#F06449",
    role: "Primary transaction anomaly classifier",
    explainability: "Inline TreeSHAP per scored event",
    driftGuard: "Auto-alert if PSI > 0.10",
  },
  {
    id: "ato-shield",
    name: "Account Posture Shield",
    algo: "LightGBM ATO + Policy Rules",
    auc: "0.9999",
    aucPct: 99.9,
    precision: "0.9883",
    recall: "0.9162",
    latency: "11.4 ms",
    psi: "0.017",
    accent: "#F59E0B",
    role: "Pre-settlement credential & device integrity gate",
    explainability: "Hardware binding + SIM-swap attribution",
    driftGuard: "Temporal holdout calibrated",
  },
  {
    id: "outlier-if",
    name: "Behavioral Outlier",
    algo: "IsolationForest + RobustScaler",
    auc: "0.8581",
    aucPct: 86,
    precision: "0.5656",
    recall: "0.6009",
    latency: "8.2 ms",
    psi: "0.019",
    accent: "#38BDF8",
    role: "Unsupervised zero-day shift & novel pattern detector",
    explainability: "Z-score quantile feature distances",
    driftGuard: "Robust IQR scaling resilience",
  },
  {
    id: "graph-topo",
    name: "Relational Topology",
    algo: "NetworkX + Louvain Communities",
    auc: "4-hop SCC",
    aucPct: 95,
    precision: "O(E log V)",
    recall: "Deterministic",
    latency: "< 18 ms",
    psi: "0.015",
    accent: "#34D399",
    role: "Directed cycle & pass-through mule cluster detection",
    explainability: "Cited edge paths & subgraph communities",
    driftGuard: "Temporal recency decay weighting",
  },
];

const SERVICE_SPEC_ROWS = [
  {
    service: "Real-Time Scoring API",
    capability: "38-feature stateless scoring",
    sla: "14.8 ms p95",
    compliance: "ISO 20022 / MFS",
    dot: "#F06449",
  },
  {
    service: "Session & ATO Defense",
    capability: "Hardware & velocity gating",
    sla: "11.4 ms p95",
    compliance: "PSD2 / BFIU",
    dot: "#F59E0B",
  },
  {
    service: "Relational Graph Engine",
    capability: "Multi-hop cluster resolution",
    sla: "4-hop traversal",
    compliance: "FATF Rec. 16",
    dot: "#38BDF8",
  },
  {
    service: "Advisory Synthesis",
    capability: "Citation-linked EN / বাংলা brief",
    sla: "Deterministic",
    compliance: "goAML ready",
    dot: "#A78BFA",
  },
  {
    service: "Maker-Checker Custody",
    capability: "Dual-officer SLA signoff",
    sla: "4-eyes enforced",
    compliance: "BFIU Circular",
    dot: "#34D399",
  },
  {
    service: "Chained Audit Ledger",
    capability: "Tamper-evident hash chain",
    sla: "SHA-256 seal",
    compliance: "FATF Rec. 10",
    dot: "#FB7185",
  },
];

const ChartTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl border border-[var(--card-border-hover)] bg-[var(--background)]/95 backdrop-blur-md px-3.5 py-2.5 font-mono text-xs space-y-1"
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <div className="text-[var(--foreground-muted)] pb-1 border-b border-[var(--rule)]">
        {label}
      </div>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-[var(--foreground)] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || "var(--accent-primary)" }}
            />
            <span>{entry.name}</span>
          </span>
          <span className="font-medium">{entry.value} ms</span>
        </div>
      ))}
    </div>
  );
};

export default function HomepageTelemetrySection() {
  const [graphTab, setGraphTab] = useState<"latency" | "features" | "pipeline">("latency");
  const [tableTab, setTableTab] = useState<"models" | "services">("models");
  const [selectedModelIdx, setSelectedModelIdx] = useState<number>(0);

  const selectedModel = MODEL_SPEC_ROWS[selectedModelIdx] || MODEL_SPEC_ROWS[0];

  return (
    <section
      id="benchmarks"
      className="relative py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--background)] overflow-hidden"
    >
      {/* Subtle ambient background radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-[380px] w-[520px] rounded-full blur-3xl opacity-20"
        style={{
          background: "radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-sm text-[var(--accent-primary)]">
              Benchmarks &amp; architecture
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
              Transparent metrics,{" "}
              <em className="italic text-accent-gradient font-normal">verifiable</em> controls
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--rule)] bg-[var(--card-bg)] text-xs font-mono text-[var(--foreground)] shadow-xs">
              <Activity className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>14.8 ms p95 SLA</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--rule)] bg-[var(--card-bg)] text-xs font-mono text-[var(--foreground)] shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--verdigris-text)]" />
              <span>PSI &lt; 0.025 calibrated</span>
            </span>
            <Link
              href="/evals"
              className="text-sm font-mono text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)] hover:decoration-[var(--accent-primary)] transition-colors ml-1"
            >
              Synthetic benchmark manifest
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 Cols: Multi-Series Benchmarks, Weights & Topology */}
          <div className="lg:col-span-5 rounded-2xl surface-elevated flex flex-col justify-between overflow-hidden">
            <div>
              <div
                aria-hidden="true"
                className="h-[2px] w-full"
                style={{
                  background:
                    "linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-tertiary) 100%)",
                }}
              />
              <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)]/85 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: "latency", label: "Latency curve", dot: "#F06449" },
                    { id: "features", label: "Feature weights", dot: "#38BDF8" },
                    { id: "pipeline", label: "Topology", dot: "#34D399" },
                  ].map((t) => {
                    const active = graphTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setGraphTab(t.id as typeof graphTab)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          active
                            ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--card-border-hover)] shadow-sm"
                            : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {active && (
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: t.dot }}
                          />
                        )}
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-xs text-[var(--foreground-muted)]">
                  Synthetic
                </span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              {graphTab === "latency" && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-[var(--foreground-muted)]">
                      Tail p95 vs Median p50 (ms)
                    </span>
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[var(--foreground)]">
                        <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                        p95
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[var(--foreground)]">
                        <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                        p50
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={LATENCY_BENCHMARKS} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                        <defs>
                          <linearGradient id="nexusP95Grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity={0.38} />
                            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity={0.02} />
                          </linearGradient>
                          <linearGradient id="nexusP50Grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.28} />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="var(--rule)" strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="load"
                          stroke="var(--foreground-muted)"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[0, 20]}
                          stroke="var(--foreground-muted)"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <ReferenceLine
                          y={18}
                          stroke="var(--verdigris)"
                          strokeDasharray="4 4"
                          strokeOpacity={0.6}
                          label={{
                            value: "18 ms SLA ceiling",
                            position: "insideTopRight",
                            fill: "var(--verdigris-text)",
                            fontSize: 11,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="p95"
                          name="p95 Tail"
                          stroke="var(--accent-primary)"
                          strokeWidth={2.5}
                          fill="url(#nexusP95Grad)"
                          activeDot={{ r: 5, fill: "var(--accent-primary)", stroke: "var(--background)", strokeWidth: 2 }}
                        />
                        <Area
                          type="monotone"
                          dataKey="p50"
                          name="p50 Median"
                          stroke="#38BDF8"
                          strokeWidth={2}
                          fill="url(#nexusP50Grad)"
                          activeDot={{ r: 4, fill: "#38BDF8", stroke: "var(--background)", strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Quick Summary Readout Strip */}
                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3 py-2">
                      <div className="text-[11px] text-[var(--foreground-muted)]">p50 @ 10k TPS</div>
                      <div className="font-mono text-sm font-medium text-[#38BDF8] tabular-nums mt-0.5">
                        6.4 ms
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3 py-2">
                      <div className="text-[11px] text-[var(--foreground-muted)]">p95 @ 10k TPS</div>
                      <div className="font-mono text-sm font-medium text-[var(--accent-primary)] tabular-nums mt-0.5">
                        14.8 ms
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3 py-2">
                      <div className="text-[11px] text-[var(--foreground-muted)]">SLA Headroom</div>
                      <div className="font-mono text-sm font-medium text-[var(--verdigris-text)] tabular-nums mt-0.5">
                        17.8%
                      </div>
                    </div>
                  </div>
                </>
              )}

              {graphTab === "features" && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-[var(--foreground-muted)]">
                      Global TreeSHAP weight by signal domain
                    </span>
                    <span className="font-mono text-xs text-[var(--verdigris-text)]">
                      38 signals
                    </span>
                  </div>
                  <div className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={FEATURE_CATEGORIES}
                        layout="vertical"
                        margin={{ top: 4, right: 16, left: 12, bottom: 4 }}
                      >
                        <CartesianGrid stroke="var(--rule)" strokeDasharray="3 3" horizontal={false} />
                        <XAxis
                          type="number"
                          stroke="var(--foreground-muted)"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="group"
                          width={136}
                          stroke="var(--foreground-muted)"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="weight" name="Domain share (%)" radius={[0, 6, 6, 0]}>
                          {FEATURE_CATEGORIES.map((item, idx) => (
                            <Cell key={idx} fill={item.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3.5 py-2.5 text-xs font-mono text-[var(--foreground-muted)] flex items-center justify-between">
                    <span>Top 2 families (Baseline + Device)</span>
                    <span className="text-[var(--foreground)] font-medium">57.2% attribution</span>
                  </div>
                </>
              )}

              {graphTab === "pipeline" && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-[var(--foreground-muted)]">
                      Deterministic multi-stage execution flow
                    </span>
                    <span className="font-mono text-sm text-[var(--verdigris-text)]">
                      4-stage DAG
                    </span>
                  </div>
                  <div
                    className="relative h-[250px] flex items-center justify-center rounded-xl border border-[var(--rule)] bg-[var(--background)] overflow-hidden"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 50% 50%, var(--accent-subtle) 0%, transparent 72%)",
                    }}
                  >
                    <svg viewBox="0 0 360 190" className="w-full h-56" aria-label="Architecture diagram">
                      <defs>
                        <linearGradient id="topoEdge" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#38BDF8" />
                          <stop offset="50%" stopColor="#F06449" />
                          <stop offset="100%" stopColor="#34D399" />
                        </linearGradient>
                      </defs>
                      <line x1="65" y1="95" x2="140" y2="55" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="2" />
                      <line x1="65" y1="95" x2="140" y2="135" stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="2" />
                      <line x1="140" y1="55" x2="225" y2="95" stroke="url(#topoEdge)" strokeWidth="2.4" />
                      <line x1="140" y1="135" x2="225" y2="95" stroke="url(#topoEdge)" strokeWidth="2.4" />
                      <line x1="225" y1="95" x2="305" y2="95" stroke="#34D399" strokeWidth="2.4" />

                      <circle cx="65" cy="95" r="21" fill="var(--card-bg)" stroke="#38BDF8" strokeWidth="1.8" />
                      <text x="65" y="99" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="monospace">INGEST</text>

                      <circle cx="140" cy="55" r="20" fill="var(--card-bg)" stroke="#F06449" strokeWidth="1.8" />
                      <text x="140" y="59" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="monospace">ML</text>

                      <circle cx="140" cy="135" r="20" fill="var(--card-bg)" stroke="#F59E0B" strokeWidth="1.8" />
                      <text x="140" y="139" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="monospace">GRAPH</text>

                      <circle cx="225" cy="95" r="21" fill="var(--card-bg)" stroke="#A78BFA" strokeWidth="1.8" />
                      <text x="225" y="99" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="monospace">4-EYES</text>

                      <circle cx="305" cy="95" r="21" fill="var(--card-bg)" stroke="#34D399" strokeWidth="1.8" />
                      <text x="305" y="99" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="monospace">SEAL</text>

                      <text x="140" y="25" textAnchor="middle" fill="#F06449" fontSize="9" fontFamily="monospace">14.8 ms</text>
                      <text x="140" y="172" textAnchor="middle" fill="#F59E0B" fontSize="9" fontFamily="monospace">4-Hop</text>
                      <text x="305" y="132" textAnchor="middle" fill="#34D399" fontSize="9" fontFamily="monospace">SHA-256</text>
                    </svg>
                  </div>
                  <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3.5 py-2.5 text-xs font-mono text-[var(--foreground-muted)] flex items-center justify-between">
                    <span>Synchronous pre-settlement lock</span>
                    <span className="text-[var(--verdigris-text)] font-medium">BFIU audit ready</span>
                  </div>
                </>
              )}

              <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-sm text-[var(--foreground-muted)]">
                <span>Temporal holdout calibration</span>
                <Link
                  href="/evals"
                  className="font-medium text-[var(--foreground)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  Full Benchmarks →
                </Link>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Interactive Engine & Capability Specification Matrix */}
          <div className="lg:col-span-7 rounded-2xl surface-elevated flex flex-col justify-between overflow-hidden">
            <div>
              <div
                aria-hidden="true"
                className="h-[2px] w-full"
                style={{
                  background:
                    "linear-gradient(90deg, var(--accent-secondary) 0%, var(--accent-primary) 50%, var(--verdigris) 100%)",
                }}
              />
              <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)]/85 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: "models", label: "Model benchmarks" },
                    { id: "services", label: "Capabilities & SLA" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTableTab(t.id as typeof tableTab)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        tableTab === t.id
                          ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--card-border-hover)] shadow-sm"
                          : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-[var(--foreground-muted)]">
                  {tableTab === "models" ? "Click row to inspect engine" : "6 platform services"}
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between">
              <div className="overflow-x-auto">
                {tableTab === "models" ? (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[var(--rule)] text-[var(--foreground-muted)]">
                        <th className="py-3.5 px-5 font-medium">Engine &amp; Stack</th>
                        <th className="py-3.5 px-4 font-medium text-right">ROC-AUC</th>
                        <th className="py-3.5 px-4 font-medium text-right">Precision</th>
                        <th className="py-3.5 px-4 font-medium text-right">Recall</th>
                        <th className="py-3.5 px-4 font-medium text-right">Speed</th>
                        <th className="py-3.5 px-5 font-medium text-right">PSI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--rule)]">
                      {MODEL_SPEC_ROWS.map((m, idx) => {
                        const selected = idx === selectedModelIdx;
                        return (
                          <tr
                            key={m.id}
                            onClick={() => setSelectedModelIdx(idx)}
                            className={`cursor-pointer transition-colors ${
                              selected
                                ? "bg-[var(--background-tertiary)]/90"
                                : "hover:bg-[var(--surface-hover)]"
                            }`}
                            style={
                              selected
                                ? { boxShadow: `inset 3px 0 0 ${m.accent}` }
                                : undefined
                            }
                          >
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-2 font-medium text-[var(--foreground)]">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: m.accent }}
                                />
                                <span>{m.name}</span>
                              </div>
                              <div className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5 pl-4">
                                {m.algo}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-right tabular-nums whitespace-nowrap">
                              <div className="text-[var(--foreground)] font-medium">{m.auc}</div>
                              <div className="mt-1 ml-auto h-1 w-14 rounded-full bg-[var(--rule)] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${m.aucPct}%`, backgroundColor: m.accent }}
                                />
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-right text-[var(--foreground)] tabular-nums whitespace-nowrap">
                              {m.precision}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-right text-[var(--foreground-muted)] tabular-nums whitespace-nowrap">
                              {m.recall}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-right whitespace-nowrap tabular-nums">
                              <span
                                className="inline-block px-2 py-0.5 rounded-md border border-[var(--rule)] bg-[var(--background)] text-xs font-medium"
                                style={{ color: m.accent }}
                              >
                                {m.latency}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 font-mono text-right text-[var(--verdigris-text)] tabular-nums whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-[var(--verdigris)]" />
                                {m.psi}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[var(--rule)] text-[var(--foreground-muted)]">
                        <th className="py-3.5 px-5 font-medium">Service</th>
                        <th className="py-3.5 px-4 font-medium">Scope</th>
                        <th className="py-3.5 px-4 font-medium text-right">SLA</th>
                        <th className="py-3.5 px-5 font-medium text-right">Alignment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--rule)]">
                      {SERVICE_SPEC_ROWS.map((s) => (
                        <tr key={s.service} className="hover:bg-[var(--surface-hover)] transition-colors">
                          <td className="py-3.5 px-5 font-medium text-[var(--foreground)] whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: s.dot }}
                              />
                              <span>{s.service}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[var(--foreground-muted)]">
                            {s.capability}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-right whitespace-nowrap">
                            <span className="inline-block px-2.5 py-0.5 rounded-md border border-[var(--rule)] bg-[var(--background)] text-xs text-[var(--accent-primary)]">
                              {s.sla}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-right text-xs text-[var(--foreground)] whitespace-nowrap">
                            {s.compliance}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Selected Engine Detail Drawer (Fills whitespace with actionable calibration context) */}
              {tableTab === "models" && (
                <div className="mx-5 my-4 rounded-xl border border-[var(--rule)] bg-[var(--background)]/85 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <div className="text-[11px] font-mono text-[var(--foreground-muted)]">
                      Operational Role
                    </div>
                    <div className="text-xs font-medium text-[var(--foreground)] mt-1 leading-relaxed">
                      {selectedModel.role}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-[var(--foreground-muted)]">
                      Explainability Method
                    </div>
                    <div className="text-xs font-medium text-[var(--foreground)] mt-1 leading-relaxed">
                      {selectedModel.explainability}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-[var(--foreground-muted)]">
                      Calibration &amp; Drift Policy
                    </div>
                    <div
                      className="text-xs font-mono font-medium mt-1 leading-relaxed"
                      style={{ color: selectedModel.accent }}
                    >
                      {selectedModel.driftGuard}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-4 border-t border-[var(--rule)] bg-[var(--background)]/85 flex items-center justify-between text-sm text-[var(--foreground-muted)]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--verdigris-text)]" />
                <span>
                  {tableTab === "models"
                    ? "Continuous PSI monitoring across temporal holdouts"
                    : "All operator workspaces enforced via RBAC authentication"}
                </span>
              </span>
              <Link
                href="/docs"
                className="inline-flex items-center gap-1.5 font-medium text-[var(--foreground)] hover:text-[var(--accent-primary)] transition-colors"
              >
                <span>Technical reference</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
