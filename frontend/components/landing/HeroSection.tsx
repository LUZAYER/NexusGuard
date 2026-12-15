"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

interface CapabilityTab {
  id: string;
  label: string;
  title: string;
  architecture: string;
  sla: string;
  primaryMetric: string;
  primaryLabel: string;
  summary: string;
  accentHex: string;
  specs: { key: string; value: string }[];
  href: string;
  cta: string;
}

const CAPABILITIES: CapabilityTab[] = [
  {
    id: "scoring",
    label: "Risk Engine",
    title: "Supervised Transaction Scoring",
    architecture: "LightGBM + HistGB + ExtraTrees",
    sla: "14.8 ms p95",
    primaryMetric: "0.9981",
    primaryLabel: "Holdout ROC-AUC",
    accentHex: "var(--accent-primary)",
    summary:
      "Evaluates tabular payment streams against calibrated customer baselines with inline TreeSHAP explanations.",
    specs: [
      { key: "Feature Space", value: "38 engineered dimensions" },
      { key: "Holdout Precision", value: "0.9886 validated" },
      { key: "Drift Tolerance", value: "PSI < 0.1 continuous" },
      { key: "Throughput", value: "10,000+ TPS horizontal" },
    ],
    href: "/evals",
    cta: "View benchmarks",
  },
  {
    id: "ato",
    label: "Session Shield",
    title: "Hardware & Account Posture",
    architecture: "LightGBM Classifier + Policy Rules",
    sla: "11.4 ms step-up",
    primaryMetric: "0.9999",
    primaryLabel: "Holdout ROC-AUC",
    accentHex: "var(--accent-secondary)",
    summary:
      "Verifies device binding continuity and session velocity prior to settlement release.",
    specs: [
      { key: "Recall Rate", value: "0.9162 validated" },
      { key: "Precision Rate", value: "0.9883 validated" },
      { key: "Execution Mode", value: "Synchronous pre-auth" },
      { key: "Privacy Model", value: "Salted SHA hardware IDs" },
    ],
    href: "/docs",
    cta: "Read API spec",
  },
  {
    id: "graph",
    label: "Graph Core",
    title: "Multi-Hop Relational Engine",
    architecture: "NetworkX + Louvain Communities",
    sla: "4-hop bound",
    primaryMetric: "O(E log V)",
    primaryLabel: "Cycle Traversal",
    accentHex: "var(--accent-tertiary)",
    summary:
      "Resolves multi-entity counterparty links across accounts and shared channels to isolate structural rings.",
    specs: [
      { key: "Cycle Algorithm", value: "Tarjan strongly connected" },
      { key: "Community Metric", value: "Weighted modularity" },
      { key: "Edge Decay", value: "Temporal recency weights" },
      { key: "Traversal Depth", value: "1 to 4 configurable" },
    ],
    href: "/docs",
    cta: "Graph architecture",
  },
  {
    id: "custody",
    label: "Custody Vault",
    title: "4-Eyes Dual Governance",
    architecture: "RBAC Approval + SHA-256 Chain",
    sla: "Zero-trust append",
    primaryMetric: "SHA-256",
    primaryLabel: "Tamper Verification",
    accentHex: "var(--verdigris-text)",
    summary:
      "Enforces strict separation of duties with immutable compliance digests aligned to BFIU and FATF standards.",
    specs: [
      { key: "Access Control", value: "JWT + permission scopes" },
      { key: "Approval Gate", value: "Dual-officer mandatory" },
      { key: "Audit Ledger", value: "Chained Prev -> Entry hash" },
      { key: "Regulatory Pack", value: "BFIU STR / FATF 10 & 16" },
    ],
    href: "/demo",
    cta: "Architecture brief",
  },
];

export default function HeroSection() {
  const [activeId, setActiveId] = useState<string>("scoring");
  const [cardState, setCardState] = useState<{
    rx: number;
    ry: number;
    gx: number;
    gy: number;
    hover: boolean;
  }>({ rx: 0, ry: 0, gx: 50, gy: 25, hover: false });

  const active = CAPABILITIES.find((c) => c.id === activeId) || CAPABILITIES[0];

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
    const py = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
    const nx = (px / 100 - 0.5) * 2;
    const ny = (py / 100 - 0.5) * 2;
    setCardState({
      rx: -ny * 4,
      ry: nx * 5,
      gx: px,
      gy: py,
      hover: true,
    });
  };

  return (
    <section className="relative overflow-hidden bg-[var(--background)] text-[var(--foreground)] pt-14 pb-20 lg:pt-20 lg:pb-24 border-b border-[var(--rule)]">
      {/* Subtle architectural mesh grid + ambient radial highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-80 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full blur-3xl opacity-35"
        style={{
          background: "radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-[-6%] h-[460px] w-[460px] rounded-full blur-3xl opacity-25"
        style={{
          background: "radial-gradient(circle, rgba(56, 189, 248, 0.25) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left 6 Cols: Headline + Colored Focus + KPI Bar */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[var(--rule)] bg-[var(--card-bg)]/90 shadow-sm text-sm text-[var(--foreground)]">
              <span className="h-2 w-2 rounded-full bg-[var(--verdigris)] shadow-[0_0_8px_var(--verdigris)]" />
              <ShieldCheck className="w-4 h-4 text-[var(--verdigris-text)]" strokeWidth={1.6} />
              <span>Institutional Financial Crime &amp; AML Infrastructure</span>
            </div>

            <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-[78px] font-normal tracking-[-0.025em] leading-[0.98] text-[var(--foreground)]">
              Precision intelligence for{" "}
              <em className="italic text-accent-gradient font-normal">trusted</em> finance.
            </h1>

            <p className="text-lg sm:text-[19px] text-[var(--foreground-muted)] leading-[1.6] max-w-xl">
              Sub-15ms ensemble scoring, multi-hop graph resolution, and dual-control BFIU custody
              engineered for commercial banks and payment networks.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full btn-accent-primary text-[15px] font-medium"
              >
                <span>Request Institutional Demo</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center px-6 py-3.5 rounded-full border border-[var(--rule)] bg-[var(--card-bg)]/85 text-[15px] font-medium text-[var(--foreground)] shadow-sm hover:border-[var(--accent-primary)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                Operator Sign In
              </Link>
            </div>

            <div className="pt-7 border-t border-[var(--rule)] grid grid-cols-2 sm:grid-cols-4 gap-5">
              <div className="space-y-1.5">
                <div className="h-0.5 w-8 rounded-full bg-[var(--accent-primary)]" />
                <div className="font-display text-3xl font-medium text-[var(--foreground)] tabular-nums">
                  14.8 ms
                </div>
                <div className="text-sm text-[var(--foreground-muted)]">p95 API latency</div>
              </div>
              <div className="space-y-1.5">
                <div className="h-0.5 w-8 rounded-full bg-[var(--verdigris)]" />
                <div className="font-display text-3xl font-medium text-[var(--verdigris-text)] tabular-nums">
                  0.9981
                </div>
                <div className="text-sm text-[var(--foreground-muted)]">Ensemble ROC-AUC</div>
              </div>
              <div className="space-y-1.5">
                <div className="h-0.5 w-8 rounded-full bg-[var(--accent-tertiary)]" />
                <div className="font-display text-3xl font-medium text-[var(--foreground)] tabular-nums">
                  4-Hop
                </div>
                <div className="text-sm text-[var(--foreground-muted)]">Graph traversal</div>
              </div>
              <div className="space-y-1.5">
                <div className="h-0.5 w-8 rounded-full bg-[var(--accent-secondary)]" />
                <div className="font-display text-3xl font-medium text-[var(--foreground)] tabular-nums">
                  SHA-256
                </div>
                <div className="text-sm text-[var(--foreground-muted)]">Dual-control seal</div>
              </div>
            </div>
          </div>

          {/* Right 6 Cols: Dimensional 3D-Tilt Spec Card with Live Cursor Highlight */}
          <div className="lg:col-span-6">
            <div
              onMouseMove={handleCardMove}
              onMouseLeave={() =>
                setCardState((prev) => ({ ...prev, rx: 0, ry: 0, hover: false }))
              }
              className="relative rounded-2xl surface-elevated overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `perspective(1200px) rotateX(${cardState.rx.toFixed(
                  2
                )}deg) rotateY(${cardState.ry.toFixed(2)}deg)`,
              }}
            >
              {/* Top luminous specular highlight bar */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full"
                style={{
                  background:
                    "linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 52%, var(--accent-tertiary) 100%)",
                }}
              />

              {/* Cursor-tracked radial sheen overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: cardState.hover ? 1 : 0.35,
                  background: `radial-gradient(460px circle at ${cardState.gx.toFixed(
                    1
                  )}% ${cardState.gy.toFixed(1)}%, var(--accent-glow), transparent 62%)`,
                }}
              />

              <div className="relative z-10">
                <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)]/85 backdrop-blur-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CAPABILITIES.map((cap) => {
                      const selected = cap.id === active.id;
                      return (
                        <button
                          key={cap.id}
                          type="button"
                          onClick={() => setActiveId(cap.id)}
                          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer border inline-flex items-center gap-2 ${
                            selected
                              ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border-[var(--card-border-hover)] shadow-sm"
                              : "bg-transparent text-[var(--foreground-muted)] border-transparent hover:text-[var(--foreground)]"
                          }`}
                        >
                          {selected && (
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: cap.accentHex }}
                            />
                          )}
                          <span>{cap.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded-full border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)] tabular-nums">
                    {active.sla}
                  </span>
                </div>

                <div className="p-6 sm:p-7 border-b border-[var(--rule)] flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-sm">
                    <div
                      className="font-mono text-xs font-medium"
                      style={{ color: active.accentHex }}
                    >
                      {active.architecture}
                    </div>
                    <h2 className="font-display text-xl font-medium text-[var(--foreground)]">
                      {active.title}
                    </h2>
                    <p className="text-sm text-[var(--foreground-muted)] leading-relaxed pt-1">
                      {active.summary}
                    </p>
                  </div>

                  <div className="text-right">
                    <div
                      className="font-display text-4xl font-medium tabular-nums leading-none"
                      style={{ color: active.accentHex }}
                    >
                      {active.primaryMetric}
                    </div>
                    <div className="font-mono text-xs text-[var(--foreground-muted)] mt-1.5">
                      {active.primaryLabel}
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-7 grid grid-cols-2 gap-4">
                  {active.specs.map((spec) => (
                    <div
                      key={spec.key}
                      className="rounded-xl border border-[var(--rule)] bg-[var(--background)]/80 px-4 py-3 shadow-xs hover:border-[var(--card-border-hover)] transition-colors"
                    >
                      <div className="text-xs text-[var(--foreground-muted)]">{spec.key}</div>
                      <div className="font-mono text-sm font-medium text-[var(--foreground)] mt-1 tabular-nums">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-6 sm:px-7 py-4 border-t border-[var(--rule)] bg-[var(--background)]/85 flex items-center justify-between gap-4">
                  <span className="text-sm text-[var(--foreground-muted)]">
                    Deterministic inference · Zero PII in stateless memory
                  </span>
                  <Link
                    href={active.href}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--card-border-hover)] bg-[var(--card-bg)] hover:border-[var(--accent-primary)] text-sm font-medium text-[var(--foreground)] shrink-0 shadow-xs transition-colors"
                  >
                    <span>{active.cta}</span>
                    <ArrowRight className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
