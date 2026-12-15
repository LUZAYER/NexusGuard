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
    name: "Transaction Scoring API",
    shortDesc: "Real-time 38-feature risk evaluation across payment rails",
    href: "/docs",
    ctaLabel: "Read API specification",
    endpoint: "POST /api/v1/transactions/score",
    latency: "14.8 ms p95",
    description:
      "Evaluates Cash-In, Cash-Out, Merchant Payment, and Wallet Transfer payloads in real time against each customer's calibrated rolling baseline.",
    highlights: [
      { label: "Holdout ROC-AUC", value: "0.9981" },
      { label: "Feature vector", value: "38 live signals" },
      { label: "Explainability", value: "Per-call TreeSHAP" },
    ],
    workflow: [
      "Normalize MFS wallets, NPSB, and BEFTN interbank schemas",
      "Compute rolling baseline deviations and velocity metrics in memory",
      "Return risk tier verdict and attribution factors synchronously",
    ],
    Icon: Activity,
  },
  {
    id: "walletguard",
    name: "Session & Account Shield",
    shortDesc: "Pre-settlement posture & hardware fingerprint gating",
    href: "/evals",
    ctaLabel: "View accuracy metrics",
    endpoint: "GET /api/v1/alerts/walletguard",
    latency: "11.4 ms step-up",
    description:
      "Protects retail and merchant wallets by scoring hardware binding changes, authentication failure bursts, and behavioral session anomalies before payout.",
    highlights: [
      { label: "Holdout ROC-AUC", value: "0.9999" },
      { label: "Holdout Precision", value: "0.9883" },
      { label: "Action Hook", value: "OTP step-up / hold" },
    ],
    workflow: [
      "Validate salted hardware fingerprint against historical bindings",
      "Correlate session velocity with authentication attempt timing",
      "Issue real-time step-up challenge before settlement finality",
    ],
    Icon: ShieldAlert,
  },
  {
    id: "graph",
    name: "Relational Graph Engine",
    shortDesc: "Multi-hop entity resolution & structural cycle discovery",
    href: "/docs",
    ctaLabel: "Explore graph specs",
    endpoint: "GET /api/v1/network/entity/{id}",
    latency: "4-hop traversal",
    description:
      "Builds multi-entity graphs across accounts, channels, and shared devices to surface hidden fan-in hubs and circular transfer topologies.",
    highlights: [
      { label: "Community detection", value: "Louvain modularity" },
      { label: "Cycle finder", value: "Tarjan SCC" },
      { label: "Hop depth", value: "1 to 4 hops" },
    ],
    workflow: [
      "Construct weighted counterparty subgraphs around trigger entities",
      "Isolate directed wash paths and shared endpoint clusters",
      "Feed structural risk scores back into the composite verdict",
    ],
    Icon: GitBranch,
  },
  {
    id: "investigations",
    name: "Advisory Synthesis",
    shortDesc: "Structured EN / বাংলা investigation briefs with citations",
    href: "/docs",
    ctaLabel: "Review dossier schema",
    endpoint: "POST /api/v1/investigations/{id}/report",
    latency: "Citation-verified",
    description:
      "Generates structured bilingual compliance summaries where every statement maps cleanly to verified model attributions and graph relationships.",
    highlights: [
      { label: "Citation standard", value: "Inline marker links" },
      { label: "Export format", value: "PDF + BFIU pack" },
      { label: "Language support", value: "English & বাংলা" },
    ],
    workflow: [
      "Consolidate tabular attributions and graph structural context",
      "Anchor each narrative claim to traceable evidence identifiers",
      "Prepare review-ready packs for authorized compliance officers",
    ],
    Icon: FileSearch,
  },
  {
    id: "cases",
    name: "Maker-Checker Custody",
    shortDesc: "4-eyes dual authorization & BFIU goAML queues",
    href: "/pricing",
    ctaLabel: "Compare governance tiers",
    endpoint: "POST /api/v1/cases/{id}/authorize",
    latency: "RBAC enforced",
    description:
      "Enforces strict role separation between analysts, reviewers, and compliance approvers prior to executing holds or regulatory escalations.",
    highlights: [
      { label: "Control model", value: "Dual-control mandatory" },
      { label: "Approval flow", value: "Proposed -> Reviewed -> MLRO" },
      { label: "Authentication", value: "JWT + permission scopes" },
    ],
    workflow: [
      "Route escalated dossiers to role-authorized compliance queues",
      "Enforce independent second-officer verification on holds",
      "Export standardized BFIU & FATF supporting packages",
    ],
    Icon: Briefcase,
  },
  {
    id: "audit",
    name: "Audit Chain & Drift Ops",
    shortDesc: "SHA-256 tamper verification & PSI feature stability",
    href: "/demo",
    ctaLabel: "Schedule walkthrough",
    endpoint: "GET /api/v1/audit/verify-chain",
    latency: "Cryptographic Seal",
    description:
      "Anchors every system verdict, officer signature, and model governance update into a hash-chained ledger alongside continuous PSI drift monitoring.",
    highlights: [
      { label: "Chain integrity", value: "Prev -> Entry SHA-256" },
      { label: "Model monitor", value: "14-day PSI window" },
      { label: "Observability", value: "Latency & token cost" },
    ],
    workflow: [
      "Append immutable SHA-256 links across every disposition event",
      "Verify full cryptographic chain continuity on demand",
      "Alert governance owners whenever PSI exceeds threshold bounds",
    ],
    Icon: Lock,
  },
];

export default function PlatformShowcase() {
  const [selectedId, setSelectedId] = useState<string>("transactions");
  const mod = MODULES.find((m) => m.id === selectedId) || MODULES[0];
  const ActiveIcon = mod.Icon;

  return (
    <section className="py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--card-bg)]">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs text-[var(--accent-primary)]">
              Modular platform suite
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
              Six core capabilities built for banking rails
            </h2>
            <p className="text-sm sm:text-base text-[var(--foreground-muted)]">
              Select a service module to inspect its execution architecture, throughput SLA, and compliance scope.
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
          <div className="lg:col-span-5 rounded-xl border border-[var(--rule)] bg-[var(--background)] divide-y divide-[var(--rule)] overflow-hidden">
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
                        : "border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)]"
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

          <div className="lg:col-span-7 rounded-xl border border-[var(--rule)] bg-[var(--background)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--rule)] bg-[var(--card-bg)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ActiveIcon className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[var(--foreground)]">{mod.name}</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <code className="px-2.5 py-1 rounded-md border border-[var(--rule)] bg-[var(--background)] text-[var(--foreground-muted)]">
                  {mod.endpoint}
                </code>
                <span className="text-[var(--verdigris-text)]">{mod.latency}</span>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm sm:text-base text-[var(--foreground)] leading-relaxed">
                {mod.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {mod.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] p-4"
                  >
                    <div className="text-xs text-[var(--foreground-muted)]">{h.label}</div>
                    <div className="font-display text-lg font-medium text-[var(--foreground)] mt-1 tabular-nums">
                      {h.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[var(--rule)]">
                <div className="text-xs font-medium text-[var(--foreground-muted)]">
                  Architecture workflow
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
                  Protected behind role-based operator authentication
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
