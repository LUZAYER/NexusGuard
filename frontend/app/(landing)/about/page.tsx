import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — NexusGuard",
  description: "Compliance-first AML intelligence and forensic systems engineering.",
};

const TEAM = [
  { name: "Reyazul Islam", role: "Principal MLRO & Architecture", rail: "BEFTN / NPSB", initials: "RI" },
  { name: "Sadia Jannat", role: "Lead AML Forensic Analyst", rail: "BFIU / goAML", initials: "SJ" },
  { name: "Mohammad Badol", role: "ML & Graph Intelligence", rail: "LightGBM / GNN", initials: "MB" },
  { name: "Rafi Mahmud", role: "Risk Operations & Audit", rail: "MFS / Agent Ops", initials: "RM" },
];

const METRICS = [
  { label: "SCORING LATENCY", value: "14.8 ms", sub: "p95 · LightGBM" },
  { label: "CORPUS VERIFIED", value: "21.5M+", sub: "3.1M wallets" },
  { label: "CUSTODY MODEL", value: "4-Eyes", sub: "SHA-256 chain" },
  { label: "EGRESS POLICY", value: "0 Bytes", sub: "On-prem Ollama" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="border-b border-[var(--rule)] pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
              INSTITUTIONAL MANDATE
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.05]">
              Deterministic AML custody for banks and MFS.
            </h1>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 border border-[var(--rule)] bg-[var(--card-bg)] divide-x divide-y divide-[var(--rule)]">
            {METRICS.map((m) => (
              <div key={m.label} className="p-3.5">
                <div className="font-mono text-xs text-[var(--foreground-muted)]">{m.label}</div>
                <div className="font-display text-2xl text-[var(--foreground)] tabular-nums mt-0.5">{m.value}</div>
                <div className="font-mono text-xs text-[var(--brass-text)]">{m.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[var(--rule)] bg-[var(--card-bg)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]">
          {TEAM.map((m) => (
            <div key={m.name} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 border border-[var(--brass)] bg-[var(--background)] font-mono text-xs text-[var(--brass-text)] flex items-center justify-center">
                  {m.initials}
                </span>
                <span className="font-mono text-xs text-[var(--verdigris-text)]">{m.rail}</span>
              </div>
              <div>
                <h2 className="text-base font-medium text-[var(--foreground)]">{m.name}</h2>
                <p className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5">{m.role}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="font-display text-2xl">Explore the live compliance workspace.</div>
          <div className="flex gap-3">
            <Link href="/dashboard" className="px-5 py-2.5 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-wider rounded-lg">
              Open Command Center
            </Link>
            <Link href="/demo" className="px-4 py-2.5 border border-[var(--rule)] bg-[var(--background)] font-mono text-xs uppercase rounded-lg">
              Request Demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
