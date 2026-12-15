"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  Briefcase,
  FileSearch,
  GitBranch,
  Lock,
  ShieldAlert,
} from "lucide-react";

interface PlatformModule {
  id: string;
  name: string;
  shortDesc: string;
  href: string;
  ctaLabel: string;
  endpoint: string;
  latency: string;
  highlights: { label: string; value: string }[];
  workflow: string[];
  description: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const MODULES: PlatformModule[] = [
  {
    id: "transactions",
    name: "Transaction Intelligence",
    shortDesc: "Real-time 21.5M+ MFS and interbank scoring stream",
    href: "/monitoring/transactions",
    ctaLabel: "Open Transaction Stream",
    endpoint: "POST /api/v1/transactions/score",
    latency: "14.8 ms p95",
    description:
      "Evaluates every Cash-In, Cash-Out, Merchant Payment, and Wallet Transfer across 38 engineered velocity, amount-ratio, and peer-deviation features.",
    highlights: [
      { label: "Ledger volume", value: "21,501,868 TXNs" },
      { label: "Feature vector", value: "38 live signals" },
      { label: "Explanation", value: "Per-txn TreeSHAP" },
    ],
    workflow: [
      "Normalize bKash, Nagad, Rocket, NPSB, and BEFTN payloads",
      "Compute rolling 10m / 1h / 30d customer baseline deviations",
      "Assign composite score and queue high-risk items automatically",
    ],
    Icon: Activity,
  },
  {
    id: "walletguard",
    name: "WalletGuard ATO Shield",
    shortDesc: "SIM-swap, new hardware pairing & PIN stuffing interception",
    href: "/intelligence/walletguard",
    ctaLabel: "Open WalletGuard ATO",
    endpoint: "GET /api/v1/alerts/walletguard",
    latency: "11.4 ms step-up",
    description:
      "Monitors 3.1M wallets for shared emulator hardware IDs, rapid PIN failure spikes, impossible geo-velocity, and post-takeover drain transfers.",
    highlights: [
      { label: "Active ATO alerts", value: "49,241 triaged" },
      { label: "Protected wallets", value: "3,099,991" },
      { label: "Precision", value: "0.9883 holdout" },
    ],
    workflow: [
      "Detect unfamiliar IMEI / hardware binding and shared-device rings",
      "Correlate failed PIN bursts with sudden off-hours session logins",
      "Trigger automated OTP step-up or temporary disbursement freeze",
    ],
    Icon: ShieldAlert,
  },
  {
    id: "graph",
    name: "ScamShield & Graph Forensics",
    shortDesc: "Multi-hop mule rings, fan-in funnels & wash cycle detection",
    href: "/intelligence/network",
    ctaLabel: "Open Graph Forensics",
    endpoint: "GET /api/v1/network/entity/{code}",
    latency: "4-hop traversal",
    description:
      "Interactive pipeline, orbit, and force-directed topology exposing layered cash-out hierarchies, shared device bridges, and closed A -> B -> C -> A wash loops.",
    highlights: [
      { label: "Indexed nodes", value: "24,272 entities" },
      { label: "Directed edges", value: "34,342 flows" },
      { label: "Clustering", value: "Louvain communities" },
    ],
    workflow: [
      "Pivot across customers, wallets, hardware devices, and agent terminals",
      "Trace funds from infiltration origin through intermediary split layers",
      "Isolate closed wash cycles for joint SAR syndicate escalation",
    ],
    Icon: GitBranch,
  },
  {
    id: "investigations",
    name: "AI Investigation Workspace",
    shortDesc: "Three-pane case view with citation-linked evidence dossiers",
    href: "/investigations?txn=TXN-982173",
    ctaLabel: "Open AI Workspace",
    endpoint: "POST /api/v1/investigations/{code}/report",
    latency: "Citation-verified",
    description:
      "Unifies the priority queue, interactive subgraph, and bilingual (EN / বাংলা) advisory brief where every statement links directly to backing SHAP or graph proof.",
    highlights: [
      { label: "Evidence links", value: "[S1] [S2] [G3] tags" },
      { label: "Report export", value: "PDF + BFIU pack" },
      { label: "Language support", value: "English & বাংলা" },
    ],
    workflow: [
      "Inspect subject metadata, baseline deltas, and four-engine breakdown",
      "Verify AI-generated narrative claims via clickable citation markers",
      "Countersign disposition hold or escalate directly into a formal case",
    ],
    Icon: FileSearch,
  },
  {
    id: "cases",
    name: "Cases & Maker-Checker Custody",
    shortDesc: "4-eyes dual authorization, SLA timers & BFIU goAML workflows",
    href: "/investigations/cases",
    ctaLabel: "Open Case Custody",
    endpoint: "POST /api/v1/cases/{code}/authorize",
    latency: "RBAC enforced",
    description:
      "Enforces strict separation of duties between L1 analysts, L2 reviewers, and MLRO compliance officers across 25,000 tracked custody dossiers.",
    highlights: [
      { label: "Custody queue", value: "25,000 dossiers" },
      { label: "Approval flow", value: "Proposed -> Reviewed -> MLRO" },
      { label: "Access control", value: "JWT + permission roles" },
    ],
    workflow: [
      "Assign critical cases with countdown SLA timers to named analysts",
      "Attach freeze recommendations and evidence artifacts per dossier",
      "Require independent second-officer signature before account freeze",
    ],
    Icon: Briefcase,
  },
  {
    id: "audit",
    name: "Audit Ledger & AgentOps",
    shortDesc: "Chained SHA-256 verification log, OTel traces & PSI governance",
    href: "/admin/audit",
    ctaLabel: "Open Audit Trail",
    endpoint: "GET /api/v1/audit/verify-chain",
    latency: "50,000+ seals",
    description:
      "Every analyst action, disposition, and AI agent invocation is cryptographically hash-chained while tracking token spend, prompt versions, and feature drift.",
    highlights: [
      { label: "Hash integrity", value: "Prev -> Entry SHA-256" },
      { label: "Observability", value: "Sessions, traces & costs" },
      { label: "Model governance", value: "PSI continuous monitoring" },
    ],
    workflow: [
      "Re-compute SHA-256 hash chain on demand to prove tamper evidence",
      "Inspect AI investigator latency, token cost, and evaluation runs",
      "Monitor 14-day PSI drift thresholds across core risk features",
    ],
    Icon: Lock,
  },
];

export default function PlatformShowcase() {
  const [selectedId, setSelectedId] = useState<string>("transactions");
  const mod = MODULES.find((m) => m.id === selectedId) || MODULES[0];
  const ActiveIcon = mod.Icon;

  return (
    <section className="py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--background)]">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs text-[var(--accent-primary)]">
              Platform capabilities
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
              Six synchronized modules from ingestion to filing
            </h2>
            <p className="text-sm sm:text-base text-[var(--foreground-muted)]">
              Select a service below to inspect its workflow, throughput, and live workspace route.
            </p>
          </div>
          <Link
            href="/docs"
            className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)] shrink-0"
          >
            Read API architecture reference
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Module Selector Rail */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)] overflow-hidden">
            {MODULES.map((item, idx) => {
              const Icon = item.Icon;
              const isSelected = item.id === mod.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full px-5 py-4 text-left flex items-start gap-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[var(--background-tertiary)] shadow-[inset_2px_0_0_var(--accent-primary)]"
                      : "hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <div
                    className={`mt-0.5 h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "border-[var(--rule)] bg-[var(--card-bg)] text-[var(--accent-primary)]"
                        : "border-[var(--rule)] bg-[var(--background)] text-[var(--foreground-muted)]"
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--foreground)]">
                        {item.name}
                      </span>
                      <span className="font-mono text-xs text-[var(--foreground-muted)]">
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--foreground-muted)] mt-0.5 line-clamp-1">
                      {item.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Service Inspector */}
          <div className="lg:col-span-7 rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--rule)] bg-[var(--background)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ActiveIcon className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[var(--foreground)]">{mod.name}</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <code className="px-2.5 py-1 rounded-md border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)]">
                  {mod.endpoint}
                </code>
                <span className="text-[var(--verdigris-text)]">{mod.latency}</span>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm sm:text-base text-[var(--foreground)] leading-relaxed">
                {mod.description}
              </p>

              {/* Module KPI Trio */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {mod.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-lg border border-[var(--rule)] bg-[var(--background)] p-4"
                  >
                    <div className="text-xs text-[var(--foreground-muted)]">{h.label}</div>
                    <div className="font-display text-lg font-medium text-[var(--foreground)] mt-1 tabular-nums">
                      {h.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Execution Pipeline Steps */}
              <div className="space-y-2.5 pt-2 border-t border-[var(--rule)]">
                <div className="text-xs font-medium text-[var(--foreground-muted)]">
                  Operational execution pipeline
                </div>
                <ol className="space-y-2">
                  {mod.workflow.map((step, i) => (
                    <li key={step} className="flex items-start gap-3 text-sm text-[var(--foreground)]">
                      <span className="font-mono text-xs text-[var(--accent-primary)] mt-0.5 tabular-nums">
                        0{i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-4 border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-xs text-[var(--foreground-muted)]">
                  <Bot className="w-4 h-4" strokeWidth={1.5} />
                  Available via REST API and RBAC operator UI
                </span>
                <Link
                  href={mod.href}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--foreground)] text-[var(--background)] text-xs font-medium hover:opacity-88 transition-opacity"
                >
                  <span>{mod.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
