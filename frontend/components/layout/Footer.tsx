import Link from "next/link";
import Image from "next/image";

const FOOTER_COLUMNS = [
  {
    title: "Capabilities",
    links: [
      { label: "Operator Console", href: "/login" },
      { label: "Risk Scoring API", href: "/docs" },
      { label: "Account Integrity", href: "/evals" },
      { label: "Graph Engine Specs", href: "/docs" },
      { label: "Dual-Control Custody", href: "/pricing" },
    ],
  },
  {
    title: "Architecture",
    links: [
      { label: "Model Benchmarks", href: "/evals" },
      { label: "Technical Reference", href: "/docs" },
      { label: "System Architecture", href: "/about" },
      { label: "Release Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Documentation",
    links: [
      { label: "Deployment Tiers", href: "/pricing" },
      { label: "Request Institutional Demo", href: "/demo" },
      { label: "BFIU Alignment Overview", href: "/docs" },
      { label: "Firm Overview", href: "/about" },
    ],
  },
  {
    title: "Governance",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Use", href: "/terms" },
      { label: "System Status", href: "/evals" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--rule)] bg-[var(--background)] text-[var(--foreground)] pt-14 pb-10">
      <div className="w-full px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-[var(--rule)]">
          <div className="md:col-span-4 space-y-3 pr-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="NexusGuard"
                width={30}
                height={30}
                className="object-contain shrink-0"
              />
              <span className="font-display font-medium text-xl tracking-tight text-[var(--foreground)]">
                NexusGuard
              </span>
            </Link>
            <p className="text-sm text-[var(--foreground-muted)] max-w-xs leading-relaxed">
              Institutional AML risk scoring, network topology, and dual-control BFIU compliance infrastructure.
            </p>
            <p className="font-mono text-xs text-[var(--verdigris-text)]">
              System v4.0 · nexusguard.luzayer.xyz
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-medium text-[var(--foreground)] mb-3.5">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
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
