"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight } from "lucide-react";

const LATENCY_BENCHMARKS = [
  { load: "1k TPS", p95: 9.8, throughput: 1000 },
  { load: "2.5k TPS", p95: 11.2, throughput: 2500 },
  { load: "4k TPS", p95: 12.1, throughput: 4000 },
  { load: "6k TPS", p95: 13.4, throughput: 6000 },
  { load: "8k TPS", p95: 14.1, throughput: 8000 },
  { load: "10k TPS", p95: 14.8, throughput: 10000 },
];

const FEATURE_CATEGORIES = [
  { group: "Baseline deviation", weight: 32.4 },
  { group: "Device & session", weight: 24.8 },
  { group: "Temporal velocity", weight: 19.6 },
  { group: "Graph centrality", weight: 14.2 },
  { group: "Channel context", weight: 9.0 },
];

const MODEL_SPEC_ROWS = [
  {
    name: "Supervised Risk Core",
    algo: "LightGBM + HistGB + ExtraTrees",
    auc: "0.9981",
    precision: "0.9886",
    recall: "0.9111",
    latency: "14.8 ms",
    psi: "0.021",
  },
  {
    name: "Account Posture Shield",
    algo: "LightGBM ATO + Rules",
    auc: "0.9999",
    precision: "0.9883",
    recall: "0.9162",
    latency: "11.4 ms",
    psi: "0.017",
  },
  {
    name: "Behavioral Outlier",
    algo: "IsolationForest + RobustScaler",
    auc: "0.8581",
    precision: "0.5656",
    recall: "0.6009",
    latency: "8.2 ms",
    psi: "0.019",
  },
  {
    name: "Relational Topology",
    algo: "NetworkX + Louvain",
    auc: "4-hop SCC",
    precision: "O(E log V)",
    recall: "Deterministic",
    latency: "< 18 ms",
    psi: "0.015",
  },
];

const SERVICE_SPEC_ROWS = [
  {
    service: "Real-Time Scoring API",
    capability: "Stateless 38-feature risk evaluation",
    sla: "14.8 ms p95",
    compliance: "ISO 20022 / MFS",
    access: "REST + Webhook",
  },
  {
    service: "Session & ATO Defense",
    capability: "Pre-settlement hardware & velocity gating",
    sla: "11.4 ms p95",
    compliance: "PSD2 / BFIU",
    access: "Synchronous",
  },
  {
    service: "Relational Graph Engine",
    capability: "Multi-hop cluster & cycle detection",
    sla: "4-hop traversal",
    compliance: "FATF Rec. 16",
    access: "Query + Stream",
  },
  {
    service: "Advisory Synthesis",
    capability: "Citation-linked EN / বাংলা dossier generator",
    sla: "Deterministic fallback",
    compliance: "goAML ready",
    access: "Analyst Workspace",
  },
  {
    service: "Maker-Checker Custody",
    capability: "Dual-officer signoff & SLA workflow queue",
    sla: "4-eyes enforced",
    compliance: "BFIU Circular",
    access: "RBAC Roles",
  },
  {
    service: "Chained Audit Ledger",
    capability: "Tamper-evident SHA-256 verification chain",
    sla: "Zero-trust append",
    compliance: "FATF Rec. 10",
    access: "Cryptographic Seal",
  },
];

const ChartTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3 py-2 font-mono text-xs">
      <div className="text-[var(--foreground-muted)] mb-1">{label}</div>
      {payload.map((entry, idx) => (
        <div key={idx} className="text-[var(--foreground)] tabular-nums">
          {entry.name}: {entry.value}
        </div>
      ))}
    </div>
  );
};

export default function HomepageTelemetrySection() {
  const [graphTab, setGraphTab] = useState<"latency" | "features" | "pipeline">("latency");
  const [tableTab, setTableTab] = useState<"models" | "services">("models");

  return (
    <section className="py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--background)]">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs text-[var(--accent-primary)]">
              Verified benchmarks &amp; specifications
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
              Calibrated performance, transparent mechanics
            </h2>
          </div>

          <Link
            href="/evals"
            className="text-xs font-mono text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)]"
          >
            Synthetic benchmark manifest
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 Cols: Interactive System Benchmark Graphs */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] flex flex-col justify-between overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {[
                  { id: "latency", label: "Latency curve" },
                  { id: "features", label: "Feature families" },
                  { id: "pipeline", label: "Topology" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGraphTab(t.id as typeof graphTab)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      graphTab === t.id
                        ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--rule)]"
                        : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-[var(--foreground-muted)]">
                Synthetic benchmark
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              {graphTab === "latency" && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[var(--foreground-muted)]">
                      p95 scoring latency (ms) vs sustained TPS
                    </span>
                    <span className="font-mono text-xs text-[var(--accent-primary)] tabular-nums">
                      14.8 ms @ 10k TPS
                    </span>
                  </div>
                  <div className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={LATENCY_BENCHMARKS} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                        <XAxis
                          dataKey="load"
                          stroke="var(--foreground-muted)"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[0, 20]}
                          stroke="var(--foreground-muted)"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="p95"
                          name="p95 Latency (ms)"
                          stroke="#E85D3F"
                          strokeWidth={2}
                          fill="#E85D3F"
                          fillOpacity={0.14}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}

              {graphTab === "features" && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[var(--foreground-muted)]">
                      Global TreeSHAP weight by signal domain
                    </span>
                    <span className="font-mono text-xs text-[var(--foreground-muted)]">
                      38 total features
                    </span>
                  </div>
                  <div className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={FEATURE_CATEGORIES}
                        layout="vertical"
                        margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                      >
                        <XAxis
                          type="number"
                          stroke="var(--foreground-muted)"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="group"
                          width={118}
                          stroke="var(--foreground-muted)"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="weight" name="Domain share (%)" radius={[0, 4, 4, 0]}>
                          {FEATURE_CATEGORIES.map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={idx < 2 ? "#E85D3F" : "#74A899"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}

              {graphTab === "pipeline" && (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[var(--foreground-muted)]">
                      Abstract processing architecture
                    </span>
                    <span className="font-mono text-xs text-[var(--accent-primary)]">
                      4-stage pipeline
                    </span>
                  </div>
                  <div className="h-[250px] flex items-center justify-center rounded-lg border border-[var(--rule)] bg-[var(--background)]">
                    <svg viewBox="0 0 360 190" className="w-full h-52" aria-label="Architecture diagram">
                      <line x1="65" y1="95" x2="140" y2="55" stroke="var(--rule)" strokeWidth="1.5" />
                      <line x1="65" y1="95" x2="140" y2="135" stroke="var(--rule)" strokeWidth="1.5" />
                      <line x1="140" y1="55" x2="225" y2="95" stroke="#E85D3F" strokeWidth="2" />
                      <line x1="140" y1="135" x2="225" y2="95" stroke="#E85D3F" strokeWidth="2" />
                      <line x1="225" y1="95" x2="305" y2="95" stroke="var(--verdigris)" strokeWidth="2" />

                      <circle cx="65" cy="95" r="16" fill="var(--card-bg)" stroke="var(--rule)" strokeWidth="1.5" />
                      <text x="65" y="98" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="monospace">INGEST</text>

                      <circle cx="140" cy="55" r="15" fill="var(--card-bg)" stroke="#E85D3F" strokeWidth="1.5" />
                      <text x="140" y="58" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="monospace">ML</text>

                      <circle cx="140" cy="135" r="15" fill="var(--card-bg)" stroke="#E85D3F" strokeWidth="1.5" />
                      <text x="140" y="138" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="monospace">GRAPH</text>

                      <circle cx="225" cy="95" r="16" fill="var(--card-bg)" stroke="#E85D3F" strokeWidth="1.5" />
                      <text x="225" y="98" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="monospace">4-EYES</text>

                      <circle cx="305" cy="95" r="16" fill="var(--card-bg)" stroke="var(--verdigris)" strokeWidth="1.5" />
                      <text x="305" y="98" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="monospace">SEAL</text>
                    </svg>
                  </div>
                </>
              )}

              <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs text-[var(--foreground-muted)]">
                <span>Holdout evaluation metrics</span>
                <Link
                  href="/evals"
                  className="font-mono text-[var(--foreground)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  Full Benchmarks →
                </Link>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Ruled Model & Service Specification Tables */}
          <div className="lg:col-span-7 rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] flex flex-col justify-between overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {[
                  { id: "models", label: "Model benchmarks" },
                  { id: "services", label: "Platform services matrix" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTableTab(t.id as typeof tableTab)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      tableTab === t.id
                        ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--rule)]"
                        : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-[var(--foreground-muted)]">
                {tableTab === "models" ? "4 inference engines" : "6 modular services"}
              </span>
            </div>

            <div className="overflow-x-auto flex-1">
              {tableTab === "models" ? (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--rule)] text-[var(--foreground-muted)]">
                      <th className="py-3 px-4 font-medium">Engine</th>
                      <th className="py-3 px-4 font-medium">Architecture</th>
                      <th className="py-3 px-4 font-medium text-right">ROC-AUC</th>
                      <th className="py-3 px-4 font-medium text-right">Precision</th>
                      <th className="py-3 px-4 font-medium text-right">Recall</th>
                      <th className="py-3 px-4 font-medium text-right">Speed</th>
                      <th className="py-3 px-4 font-medium text-right">PSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--rule)]">
                    {MODEL_SPEC_ROWS.map((m) => (
                      <tr key={m.name} className="hover:bg-[var(--surface-hover)] transition-colors">
                        <td className="py-3.5 px-4 font-medium text-[var(--foreground)] whitespace-nowrap">
                          {m.name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-[var(--foreground-muted)] truncate max-w-[170px]">
                          {m.algo}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-right text-[var(--foreground)] tabular-nums whitespace-nowrap">
                          {m.auc}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-right text-[var(--foreground)] tabular-nums whitespace-nowrap">
                          {m.precision}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-right text-[var(--foreground-muted)] tabular-nums whitespace-nowrap">
                          {m.recall}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-right text-[var(--accent-primary)] tabular-nums whitespace-nowrap">
                          {m.latency}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-right text-[var(--verdigris-text)] tabular-nums whitespace-nowrap">
                          {m.psi}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--rule)] text-[var(--foreground-muted)]">
                      <th className="py-3 px-4 font-medium">Service</th>
                      <th className="py-3 px-4 font-medium">Function</th>
                      <th className="py-3 px-4 font-medium text-right">SLA</th>
                      <th className="py-3 px-4 font-medium">Alignment</th>
                      <th className="py-3 px-4 font-medium text-right">Delivery</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--rule)]">
                    {SERVICE_SPEC_ROWS.map((s) => (
                      <tr key={s.service} className="hover:bg-[var(--surface-hover)] transition-colors">
                        <td className="py-3 px-4 font-medium text-[var(--foreground)] whitespace-nowrap">
                          {s.service}
                        </td>
                        <td className="py-3 px-4 text-[var(--foreground-muted)]">
                          {s.capability}
                        </td>
                        <td className="py-3 px-4 font-mono text-right text-[var(--accent-primary)] whitespace-nowrap">
                          {s.sla}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[var(--foreground)] whitespace-nowrap">
                          {s.compliance}
                        </td>
                        <td className="py-3 px-4 font-mono text-right text-[var(--foreground-muted)] whitespace-nowrap">
                          {s.access}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-[var(--rule)] bg-[var(--background)] flex items-center justify-between text-xs text-[var(--foreground-muted)]">
              <span>
                {tableTab === "models"
                  ? "Continuous PSI monitoring across temporal holdouts"
                  : "All operational consoles require RBAC authentication"}
              </span>
              <Link
                href="/docs"
                className="inline-flex items-center gap-1 font-medium text-[var(--foreground)] hover:text-[var(--accent-primary)] transition-colors"
              >
                <span>Technical reference</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
