import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — NexusGuard",
  description: "Operational terms and compliance boundaries.",
};

const CLAUSES = [
  { id: "01", title: "Authorized Institutional Use", summary: "Platform restricted to authorized compliance, AML, and AI safety operations." },
  { id: "02", title: "Prohibited Automation", summary: "No circumvention of rate limits, unauthorized scraping, or unconsented PII collection." },
  { id: "03", title: "Rail Simulator Default", summary: "bKash, Nagad, and NPSB connectors operate on synthetic schemas unless formally provisioned." },
  { id: "04", title: "Human-in-the-Loop Decisioning", summary: "ML risk scores are advisory; account freezes require 4-eyes officer authorization." },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[var(--rule)] pb-6">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            GOVERNANCE SCHEDULE · V2.4
          </span>
          <h1 className="font-display text-4xl font-normal tracking-tight mt-1">Terms of Service</h1>
          <div className="font-mono text-xs text-[var(--foreground-muted)] mt-2">
            Effective November 20, 2026
          </div>
        </div>

        <ol className="border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)]">
          {CLAUSES.map((c) => (
            <li key={c.id} className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline">
              <div className="sm:col-span-4 font-mono text-xs text-[var(--brass-text)]">
                {c.id} · {c.title}
              </div>
              <div className="sm:col-span-8 text-sm text-[var(--foreground-muted)]">{c.summary}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
