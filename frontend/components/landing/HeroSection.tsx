"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Scenario {
  id: string;
  tabLabel: string;
  code: string;
  typology: string;
  location: string;
  amount: string;
  baselineDelta: string;
  compositeRisk: number;
  decision: string;
  latencyMs: string;
  engines: { name: string; model: string; score: number }[];
  signals: string[];
  route: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "wash-loop",
    tabLabel: "Mule Wash Loop",
    code: "TXN-982173",
    typology: "Circular 4-hop mule syndicate + unseen device",
    location: "Sylhet · 02:13 BST",
    amount: "৳18,700",
    baselineDelta: "+1,408% vs 30d median",
    compositeRisk: 94.3,
    decision: "Hold · 4-Eyes Review",
    latencyMs: "14.8 ms",
    engines: [
      { name: "Transaction risk", model: "LightGBM + HistGB", score: 86 },
      { name: "Behavioral anomaly", model: "IsolationForest", score: 94 },
      { name: "WalletGuard ATO", model: "LightGBM ATO", score: 91 },
      { name: "ScamShield graph", model: "NetworkX 4-hop", score: 78 },
    ],
    signals: [
      "Unseen hardware fingerprint DEV-8821",
      "12-wallet closed cycle A -> B -> C -> A",
      "5 outbound velocity splits within 120s",
    ],
    route: "/investigations?txn=TXN-982173",
  },
  {
    id: "ato-takeover",
    tabLabel: "Account Takeover",
    code: "ALT-S6DC07A301C",
    typology: "SIM-swap credential stuffing & PIN reset burst",
    location: "Chattogram · 23:58 UTC",
    amount: "৳32,400",
    baselineDelta: "3 failed PIN attempts in 4m",
    compositeRisk: 89.2,
    decision: "Step-Up Block",
    latencyMs: "11.4 ms",
    engines: [
      { name: "Transaction risk", model: "LightGBM + HistGB", score: 82 },
      { name: "Behavioral anomaly", model: "IsolationForest", score: 88 },
      { name: "WalletGuard ATO", model: "LightGBM ATO", score: 96 },
      { name: "ScamShield graph", model: "Device shared", score: 84 },
    ],
    signals: [
      "Shared IMEI linked to 4 unrelated wallets",
      "Impossible travel delta (Dhaka -> Chattogram 14m)",
      "Off-hours beneficiary addition before cash-out",
    ],
    route: "/intelligence/walletguard",
  },
  {
    id: "merchant-smurf",
    tabLabel: "Merchant Layering",
    code: "TXN-829232",
    typology: "Structured cash-out smurfing across agent nodes",
    location: "Dhaka · 19:42 UTC",
    amount: "৳24,910",
    baselineDelta: "19 inbound wallets -> 1 terminal",
    compositeRisk: 92.0,
    decision: "Escalate to STR",
    latencyMs: "13.2 ms",
    engines: [
      { name: "Transaction risk", model: "LightGBM + HistGB", score: 92 },
      { name: "Behavioral anomaly", model: "IsolationForest", score: 85 },
      { name: "WalletGuard ATO", model: "LightGBM ATO", score: 68 },
      { name: "ScamShield graph", model: "Louvain Cluster", score: 95 },
    ],
    signals: [
      "High fan-in ratio across newly onboarded agents",
      "Just-below-reporting-threshold split amounts",
      "Consolidated cash-out within 18 minutes",
    ],
    route: "/intelligence/network",
  },
];

export default function HeroSection() {
  const [activeId, setActiveId] = useState<string>("wash-loop");
  const active = SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];

  return (
    <section className="relative bg-[var(--background)] text-[var(--foreground)] pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-[var(--rule)]">
      <div className="w-full px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Headline + Concrete SaaS Value + Verified Stats */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2.5 text-xs text-[var(--foreground-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--verdigris)]" />
              <span>
                Real-time financial crime engine · Bangladesh MFS &amp; Banking
              </span>
            </div>

            <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-[72px] font-normal tracking-[-0.025em] leading-[0.98] text-[var(--foreground)]">
              Quiet interfaces for{" "}
              <em className="italic text-[var(--accent-primary)] font-normal">relentless</em>{" "}
              AML defense.
            </h1>

            <p className="text-base sm:text-[17px] text-[var(--foreground-muted)] leading-[1.6] max-w-xl">
              Score transactions in 14.8 ms with a LightGBM ensemble, expose 4-hop mule networks,
              stop SIM-swap account takeovers, and seal every BFIU decision with 4-eyes Maker-Checker custody.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] text-sm font-medium hover:opacity-88 transition-opacity"
              >
                <span>Open Command Center</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>

              <Link
                href="/investigations?txn=TXN-982173"
                className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)] hover:decoration-[var(--accent-primary)] transition-colors"
              >
                Inspect live case TXN-982173
              </Link>
            </div>

            {/* Verified Corpus & Inference Telemetry */}
            <div className="pt-6 border-t border-[var(--rule)] grid grid-cols-2 sm:grid-cols-4 gap-5">
              <div>
                <div className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                  14.8 ms
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  p95 scoring latency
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
                  21.5M+
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  Indexed transactions
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                  3.1M
                </div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">
                  Protected wallets
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Typology & Scoring Simulator */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] overflow-hidden">
              {/* Interactive Scenario Selector Header */}
              <div className="px-4 py-3 border-b border-[var(--rule)] bg-[var(--background)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SCENARIOS.map((sc) => {
                    const selected = sc.id === active.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setActiveId(sc.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                          selected
                            ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border-[var(--rule)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                            : "bg-transparent text-[var(--foreground-muted)] border-transparent hover:text-[var(--foreground)]"
                        }`}
                      >
                        {sc.tabLabel}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                  {active.latencyMs} inference
                </span>
              </div>

              {/* Active Scenario Header */}
              <div className="p-5 sm:p-6 border-b border-[var(--rule)] flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-[var(--foreground)] font-medium">{active.code}</span>
                    <span className="text-[var(--foreground-muted)]">·</span>
                    <span className="text-[var(--foreground-muted)]">{active.location}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {active.typology}
                  </p>
                  <div className="font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                    {active.amount} · {active.baselineDelta}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-display text-3xl font-medium text-[var(--accent-primary)] tabular-nums leading-none">
                    {active.compositeRisk.toFixed(1)}
                  </div>
                  <div className="text-xs font-mono text-[var(--foreground-muted)] mt-1">
                    {active.decision}
                  </div>
                </div>
              </div>

              {/* 4-Engine Model Score Breakdown */}
              <div className="p-5 sm:p-6 border-b border-[var(--rule)] space-y-3">
                <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)]">
                  <span>Multi-engine score breakdown</span>
                  <span className="font-mono">0 — 100 scale</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {active.engines.map((eng) => (
                    <div
                      key={eng.name}
                      className="rounded-lg border border-[var(--rule)] bg-[var(--background)] p-3 space-y-2"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <div className="text-xs font-medium text-[var(--foreground)]">
                            {eng.name}
                          </div>
                          <div className="font-mono text-[11px] text-[var(--foreground-muted)]">
                            {eng.model}
                          </div>
                        </div>
                        <span className="font-mono text-sm font-medium text-[var(--foreground)] tabular-nums">
                          {eng.score}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--background-tertiary)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            eng.score >= 85
                              ? "bg-[var(--accent-primary)]"
                              : "bg-[var(--foreground-muted)]"
                          }`}
                          style={{ width: `${eng.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Evidence Signals + Action Bar */}
              <div className="px-5 sm:px-6 py-4 bg-[var(--background)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <ul className="space-y-1 text-xs text-[var(--foreground-muted)]">
                  {active.signals.map((sig) => (
                    <li key={sig} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                      <span>{sig}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={active.route}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] hover:border-[var(--card-border-hover)] text-xs font-medium text-[var(--foreground)] shrink-0 transition-colors"
                >
                  <span>Inspect in workspace</span>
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
