import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers — NexusGuard",
  description: "Open engineering roles at NexusGuard.",
};

const ROLES = [
  { title: "Senior Distributed Systems (OTel / Rust)", team: "Platform Core", loc: "Dhaka / Remote", stack: "OTel · Postgres" },
  { title: "Staff ML Security & Guardrails", team: "AI Safety", loc: "Remote", stack: "LightGBM · SHAP" },
  { title: "Frontend Architect (Next.js / SVG)", team: "Command UI", loc: "Dhaka / Remote", stack: "Next 16 · TS" },
  { title: "Solutions Architect — FinTech & MFS", team: "Field Engineering", loc: "Dhaka / Hybrid", stack: "BFIU · NPSB" },
];

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="border-b border-[var(--rule)] pb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
              OPEN ROLES · DHAKA &amp; REMOTE
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] mt-1">
              Build high-stakes financial infrastructure.
            </h1>
          </div>
          <span className="font-mono text-xs text-[var(--verdigris-text)] border border-[var(--rule)] bg-[var(--card-bg)] px-3 py-1.5">
            {ROLES.length} ACTIVE OPENINGS
          </span>
        </div>

        <div className="border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)]">
          {ROLES.map((job) => (
            <div key={job.title} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
                  <span>{job.team}</span>
                  <span>·</span>
                  <span className="text-[var(--foreground-muted)]">{job.loc}</span>
                </div>
                <h2 className="text-base font-medium text-[var(--foreground)]">{job.title}</h2>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono text-xs border border-[var(--rule)] bg-[var(--background)] px-2.5 py-1 text-[var(--foreground-muted)]">
                  {job.stack}
                </span>
                <Link
                  href="/demo"
                  className="px-4 py-2 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-wider rounded-lg"
                >
                  Apply →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
