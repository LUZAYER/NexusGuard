import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research & Engineering Notes — NexusGuard",
  description: "Technical briefs on AML scoring, graph cycles, and Bangladesh MFS telemetry.",
};

const NOTES = [
  { date: "Nov 2026", tag: "ML / SHAP", title: "Calibrating LightGBM for High-Velocity Taka Transfers", metric: "14.8ms p95", href: "/evals" },
  { date: "Nov 2026", tag: "GRAPH", title: "Detecting Closed A→B→C→A Wash Cycles Across 4 Hops", metric: "12-Node Rings", href: "/intelligence/network" },
  { date: "Oct 2026", tag: "CUSTODY", title: "Zero-Egress Ollama Synthesis with Citation Locks", metric: "0 External Calls", href: "/investigations?txn=TXN-982173" },
  { date: "Oct 2026", tag: "AUDIT", title: "SHA-256 Append-Only Chaining for BFIU Examinations", metric: "4-Eyes SLA", href: "/admin/audit" },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[var(--rule)] pb-6">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            TECHNICAL BRIEFS
          </span>
          <h1 className="font-display text-4xl font-normal tracking-tight mt-1">Engineering Notes</h1>
        </div>

        <div className="border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)]">
          {NOTES.map((n) => (
            <Link
              key={n.title}
              href={n.href}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--surface-hover)] transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--brass-text)]">
                  <span>{n.tag}</span>
                  <span className="text-[var(--foreground-muted)]">· {n.date}</span>
                </div>
                <h2 className="text-base font-medium text-[var(--foreground)]">{n.title}</h2>
              </div>
              <span className="font-mono text-xs text-[var(--verdigris-text)] border border-[var(--rule)] bg-[var(--background)] px-2.5 py-1 shrink-0">
                {n.metric} →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
