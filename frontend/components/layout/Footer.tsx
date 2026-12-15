import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    title: "Instruments",
    links: [
      { label: "Open Command Center", href: "/dashboard" },
      { label: "Transaction Intelligence", href: "/monitoring/transactions" },
      { label: "WalletGuard — Account Takeover", href: "/intelligence/walletguard" },
      { label: "Graph Forensics", href: "/intelligence/network" },
      { label: "Cases & Maker-Checker", href: "/investigations/cases" },
    ],
  },
  {
    title: "Evidence & Models",
    links: [
      { label: "Model Governance", href: "/analytics/models" },
      { label: "Synthetic Evaluation Manifest", href: "/evals" },
      { label: "Controlled Demo (TXN-982173)", href: "/investigations?txn=TXN-982173" },
      { label: "AgentOps & Observability", href: "/sessions" },
      { label: "Signed Audit Ledger", href: "/admin/audit" },
    ],
  },
  {
    title: "Documentation",
    links: [
      { label: "Technical Reference", href: "/docs" },
      { label: "BFIU Filing Schedule", href: "/compliance/regulatory-calendar" },
      { label: "Licensing & Deployment", href: "/pricing" },
      { label: "Request Institutional Demo", href: "/demo" },
      { label: "Firm Overview", href: "/about" },
    ],
  },
  {
    title: "Legal & Notice",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Use", href: "/terms" },
      { label: "Risk Register", href: "/governance/risk-register" },
      { label: "Engineering Changelog", href: "/changelog" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--rule)] bg-[var(--background)] text-[var(--foreground)] pt-14 pb-10">
      <div className="w-full px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-[var(--rule)]">
          <div className="md:col-span-4 space-y-3 pr-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              <span className="font-display font-medium text-lg tracking-tight text-[var(--foreground)]">
                NexusGuard
              </span>
            </Link>
            <p className="font-mono text-xs text-[var(--foreground-muted)]">
              AML Telemetry · BFIU · FATF 10 &amp; 16
            </p>
            <p className="font-mono text-xs text-[var(--verdigris-text)]">
              System v4.0 · nexusguard.luzayer.xyz
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="font-mono text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-[0.08em] mb-3">
                  {col.title}
                </h3>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-xs text-[var(--foreground-muted)] hover:text-[var(--brass-text)] transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-[var(--foreground-muted)]">
          <span>
            © {new Date().getFullYear()} NexusGuard. All corpus telemetry shown
            in sandbox mode is synthetic; see{" "}
            <Link href="/evals" className="text-[var(--brass-text)] underline">
              /evals
            </Link>
            .
          </span>
          <span>BFIU Circulars · FATF Recommendations 10 &amp; 16</span>
        </div>
      </div>
    </footer>
  );
}
