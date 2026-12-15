import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering Changelog — NexusGuard",
  description: "Release history for NexusGuard scoring, graph forensics, and mobile command.",
};

const RELEASES = [
  { version: "v4.0.0", date: "Dec 15, 2026", tag: "MAJOR", items: ["21.5M TXN · 3.1M Wallets · 25k Cases", "Compliance Room Editorial UI + Mobile Auto-Sync APK", "SHA-256 Audit Verification Ledger"] },
  { version: "v3.2.0", date: "Nov 20, 2026", tag: "ML", items: ["WalletGuard LightGBM + Isolation Forest Retrain", "TreeSHAP Citation Locking on Case Dossiers"] },
  { version: "v2.0.0", date: "Sep 10, 2026", tag: "CORE", items: ["4-Hop Mule Cycle Traversal", "RBAC Maker-Checker Authorization Flow"] },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[var(--rule)] pb-6">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            RELEASE LOG
          </span>
          <h1 className="font-display text-4xl font-normal tracking-tight mt-1">Changelog</h1>
        </div>

        <div className="border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)]">
          {RELEASES.map((rel) => (
            <div key={rel.version} className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-4 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[var(--brass-text)]">{rel.version}</span>
                  <span className="border border-[var(--rule)] px-1.5 py-0.5 font-mono text-xs">{rel.tag}</span>
                </div>
                <div className="font-mono text-xs text-[var(--foreground-muted)]">{rel.date}</div>
              </div>
              <ul className="sm:col-span-8 space-y-1.5 text-sm text-[var(--foreground)]">
                {rel.items.map((item) => (
                  <li key={item} className="font-mono text-xs flex items-center gap-2">
                    <span className="text-[var(--verdigris-text)]">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
