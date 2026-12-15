import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — NexusGuard",
  description: "Data minimization, tokenization, and sovereign storage policy.",
};

const CONTROLS = [
  { id: "01", control: "Zero Raw PII", detail: "MSISDNs, NIDs, and accounts hashed via SHA-256 + salt before ingestion." },
  { id: "02", control: "Telemetry Scope", detail: "OTel spans, latency percentiles, model scores, and risk citations only." },
  { id: "03", control: "Prompt Redaction", detail: "Credentials and tokens scrubbed at source prior to ledger archival." },
  { id: "04", control: "On-Premise Retention", detail: "Zero external cloud AI calls in sovereign VPC deployments." },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[var(--rule)] pb-6">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            DATA CUSTODY · V2.4
          </span>
          <h1 className="font-display text-4xl font-normal tracking-tight mt-1">Privacy &amp; Minimization</h1>
          <div className="font-mono text-xs text-[var(--foreground-muted)] mt-2">
            GDPR · NIST AI RMF · Bangladesh Bank Data Guidelines
          </div>
        </div>

        <ol className="border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)]">
          {CONTROLS.map((c) => (
            <li key={c.id} className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline">
              <div className="sm:col-span-4 font-mono text-xs text-[var(--verdigris-text)]">
                ✓ {c.id} · {c.control}
              </div>
              <div className="sm:col-span-8 text-sm text-[var(--foreground-muted)]">{c.detail}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
