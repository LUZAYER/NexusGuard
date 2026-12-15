"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CapabilityTab {
  id: string;
  label: string;
  title: string;
  architecture: string;
  sla: string;
  primaryMetric: string;
  primaryLabel: string;
  summary: string;
  specs: { key: string; value: string }[];
  guarantees: string[];
  href: string;
  cta: string;
}

const CAPABILITIES: CapabilityTab[] = [
  {
    id: "scoring",
    label: "Ensemble Scoring",
    title: "Supervised Transaction Risk Core",
    architecture: "LightGBM + HistGB + ExtraTrees",
    sla: "14.8 ms p95",
    primaryMetric: "0.9981",
    primaryLabel: "Holdout ROC-AUC",
    summary:
      "Evaluates tabular payment vectors against calibrated rolling baselines with real-time TreeSHAP attribution.",
    specs: [
      { key: "Feature Space", value: "38 engineered signals" },
      { key: "Holdout Precision", value: "0.9886" },
      { key: "Drift Tolerance", value: "PSI < 0.1 continuous" },
      { key: "Throughput", value: "10,000+ TPS horizontal" },
    ],
    guarantees: [
      "Deterministic feature normalization across payment rails",
      "Per-inference TreeSHAP attribution vectors included",
      "Zero PII persisted in stateless scoring memory",
    ],
    href: "/evals",
    cta: "Read model benchmarks",
  },
  {
    id: "ato",
    label: "Account Integrity",
    title: "Session & Device Posture Shield",
    architecture: "LightGBM Classifier + Policy Rules",
    sla: "11.4 ms step-up",
    primaryMetric: "0.9999",
    primaryLabel: "Holdout ROC-AUC",
    summary:
      "Detects anomalous session velocity, hardware anomalies, and credential posture shifts prior to fund settlement.",
    specs: [
      { key: "Recall Rate", value: "0.9162 validated" },
      { key: "Precision Rate", value: "0.9883 validated" },
      { key: "Execution Mode", value: "Synchronous pre-auth" },
      { key: "Response Hook", value: "OTP step-up / hold" },
    ],
    guarantees: [
      "Privacy-preserving salted hardware fingerprint hashing",
      "Configurable institution policy thresholds",
      "Sub-12ms REST verdict prior to settlement release",
    ],
    href: "/docs",
    cta: "View API specification",
  },
  {
    id: "graph",
    label: "Graph Topology",
    title: "Multi-Hop Relational Engine",
    architecture: "NetworkX + Louvain Community Detection",
    sla: "4-hop bound",
    primaryMetric: "O(E log V)",
    primaryLabel: "Cycle Traversal",
    summary:
      "Resolves multi-entity counterparty links across accounts, channels, and shared endpoints to expose structural clusters.",
    specs: [
      { key: "Cycle Algorithm", value: "Tarjan strongly connected" },
      { key: "Community Metric", value: "Weighted modularity" },
      { key: "Edge Attribution", value: "Temporal decay weights" },
      { key: "Hop Depth", value: "1 to 4 configurable" },
    ],
    guarantees: [
      "Identifies circular routing paths across intermediary relays",
      "Supports batch backfill and incremental edge streaming",
      "Exports topological evidence graphs with RBAC guardrails",
    ],
    href: "/docs",
    cta: "Explore graph specs",
  },
  {
    id: "custody",
    label: "Governance",
    title: "4-Eyes Maker-Checker Custody",
    architecture: "RBAC Approval + SHA-256 Chain",
    sla: "Cryptographic Seal",
    primaryMetric: "SHA-256",
    primaryLabel: "Tamper Verification",
    summary:
      "Enforces strict separation of duties between analysts and compliance officers with verifiable audit hashing.",
    specs: [
      { key: "Access Model", value: "JWT + Role Permissions" },
      { key: "Approval Gate", value: "Dual-control mandatory" },
      { key: "Audit Chain", value: "Prev -> Entry digest" },
      { key: "Export Formats", value: "BFIU STR / FATF 10 & 16" },
    ],
    guarantees: [
      "No sensitive customer or internal telemetry exposed publicly",
      "On-demand cryptographic chain integrity re-computation",
      "Full operator action trail aligned to regulatory audits",
    ],
    href: "/demo",
    cta: "Request architecture brief",
  },
];

export default function HeroSection() {
  const [activeId, setActiveId] = useState<string>("scoring");
  const active = CAPABILITIES.find((c) => c.id === activeId) || CAPABILITIES[0];

  return (
    <section className="relative bg-[var(--background)] text-[var(--foreground)] pt-14 pb-18 lg:pt-20 lg:pb-24 border-b border-[var(--rule)]">
      <div className="w-full px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 6 Cols: Minimalist Editorial Headline + Public Value Proposition */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2.5 text-xs text-[var(--foreground-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--verdigris)]" />
              <span>Institutional AML &amp; Risk Infrastructure</span>
            </div>

            <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-[72px] font-normal tracking-[-0.025em] leading-[0.98] text-[var(--foreground)]">
              Quiet precision for{" "}
              <em className="italic text-[var(--accent-primary)] font-normal">financial integrity</em>.
            </h1>

            <p className="text-base sm:text-[17px] text-[var(--foreground-muted)] leading-[1.6] max-w-xl">
              Real-time ML ensemble scoring, multi-hop graph resolution, and dual-control BFIU compliance
              engineered for commercial banks and Mobile Financial Services.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-5">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] text-sm font-medium hover:opacity-88 transition-opacity"
              >
                <span>Request Institutional Demo</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>

              <Link
                href="/login"
                className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)] hover:decoration-[var(--accent-primary)] transition-colors"
              >
                Operator Sign In
              </Link>
            </div>

            {/* Clean Public System Specifications */}
            <div className="pt-6 border-t border-[var(--rule)] grid grid-cols-2 sm:grid-cols-4 gap-5">
              <div>
                <div className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                  14.8 ms
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  p95 API latency
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                  0.9981
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  Ensemble ROC-AUC
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                  4 Engines
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  Parallel evaluation
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                  4-Eyes
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  SHA-256 governance
                </div>
              </div>
            </div>
          </div>

          {/* Right 6 Cols: Interactive Architecture & Capability Explorer (Public-Safe) */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--rule)] bg-[var(--background)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {CAPABILITIES.map((cap) => {
                    const selected = cap.id === active.id;
                    return (
                      <button
                        key={cap.id}
                        type="button"
                        onClick={() => setActiveId(cap.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                          selected
                            ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border-[var(--rule)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                            : "bg-transparent text-[var(--foreground-muted)] border-transparent hover:text-[var(--foreground)]"
                        }`}
                      >
                        {cap.label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                  {active.sla}
                </span>
              </div>

              <div className="p-6 border-b border-[var(--rule)] flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-sm">
                  <div className="font-mono text-xs text-[var(--foreground-muted)]">
                    {active.architecture}
                  </div>
                  <h2 className="font-display text-lg font-medium text-[var(--foreground)]">
                    {active.title}
                  </h2>
                  <p className="text-xs text-[var(--foreground-muted)] leading-relaxed pt-1">
                    {active.summary}
                  </p>
                </div>

                <div className="text-right">
                  <div className="font-display text-3xl font-medium text-[var(--accent-primary)] tabular-nums leading-none">
                    {active.primaryMetric}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--foreground-muted)] mt-1.5">
                    {active.primaryLabel}
                  </div>
                </div>
              </div>

              <div className="p-6 border-b border-[var(--rule)] grid grid-cols-2 gap-3.5">
                {active.specs.map((spec) => (
                  <div
                    key={spec.key}
                    className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3.5 py-2.5"
                  >
                    <div className="text-[11px] text-[var(--foreground-muted)]">{spec.key}</div>
                    <div className="font-mono text-xs font-medium text-[var(--foreground)] mt-0.5 tabular-nums">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-4 bg-[var(--background)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <ul className="space-y-1 text-xs text-[var(--foreground-muted)]">
                  {active.guarantees.map((g) => (
                    <li key={g} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={active.href}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] hover:border-[var(--card-border-hover)] text-xs font-medium text-[var(--foreground)] shrink-0 transition-colors"
                >
                  <span>{active.cta}</span>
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
