import Link from 'next/link';
import Image from 'next/image';
import { ShieldAlert, Globe, MessageSquare, Terminal, Code2 } from 'lucide-react';

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'FCMS Command Center', href: '/dashboard' },
      { label: 'Unified Crime Intelligence', href: '/intelligence/unified' },
      { label: 'Customer 360° CRM', href: '/intelligence/customers' },
      { label: 'Sanctions & PEP Screening', href: '/compliance/sanctions' },
      { label: 'Cases & Maker-Checker', href: '/investigations/cases' },
    ],
  },
  {
    title: 'Architecture',
    links: [
      { label: 'Sub-25ms Dual ML', href: '/models' },
      { label: 'Graph Forensics', href: '/intelligence/network' },
      { label: 'AgentOps Observability', href: '/traces' },
      { label: 'BFIU & FATF Compliance', href: '/compliance/regulatory-calendar' },
      { label: 'Model Context Protocol', href: '/integrations' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'System Documentation', href: '/docs' },
      { label: 'Interactive Pitch Deck', href: '/docs#pitch-deck' },
      { label: 'Controlled ATO Demo', href: '/monitoring/transactions/TXN-982173' },
      { label: 'API Reference', href: '/docs#api-reference' },
      { label: 'Evaluation Manifest', href: '/evals' },
    ],
  },
  {
    title: 'Institutional',
    links: [
      { label: 'About Platform', href: '/about' },
      { label: 'Pricing Plans', href: '/pricing' },
      { label: 'Air-Gapped Sovereign Ops', href: '/about' },
      { label: 'Signed Audit Ledger', href: '/admin/audit' },
      { label: 'Risk Register & Governance', href: '/governance/risk-register' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] pt-16 pb-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
          {/* Brand info */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] p-1 shadow-xs group-hover:border-[var(--accent-primary)] transition-colors">
                <Image
                  src="/logo.png"
                  alt="NexusGuard Logo"
                  width={24}
                  height={24}
                  className="object-contain"
                />
              </div>
              <span className="font-serif-luxury font-normal text-2xl tracking-wider text-[var(--foreground)]">
                NexusGuard
              </span>
            </Link>
            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
              Financial crime intelligence operating system. Sub-25ms ML scoring, multi-hop graph forensics, and autonomous AI dossiers across 21,500,000 transactions &amp; 2,050,000+ wallets.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--foreground-muted)] mt-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>FCMS Live · v4.0</span>
            </div>
          </div>

          {/* Links */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-bold text-[var(--foreground)] uppercase tracking-wider mb-4 font-mono">
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Minimal Bottom Bar */}
        <div className="pt-8 border-t border-[var(--card-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--foreground-muted)]">
          <div>
            © {new Date().getFullYear()} NexusGuard Intelligence Platform. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span>Bangladesh Bank MFS Guidelines</span>
            <span>FATF Recommendations 10 &amp; 16</span>
          </div>
        </div>
      </div>
    </footer>
  );
}