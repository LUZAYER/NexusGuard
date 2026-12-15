"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const PLATFORM_SUBMENU = [
  { label: "Command Center", href: "/dashboard", desc: "Real-time triage queue & operational telemetry" },
  { label: "Transaction Intelligence", href: "/monitoring/transactions", desc: "21.5M+ transactions with live SHAP scoring" },
  { label: "WalletGuard ATO", href: "/intelligence/walletguard", desc: "Device fingerprinting, SIM-swap & velocity traps" },
  { label: "Graph Forensics", href: "/intelligence/network", desc: "4-hop mule ring & circular wash detection" },
  { label: "AI Investigations", href: "/investigations", desc: "Three-pane workbench with cited evidence" },
  { label: "Cases & Custody", href: "/investigations/cases", desc: "Maker-checker approval workflows" },
  { label: "Evaluation Suite", href: "/evals", desc: "Holdout precision, recall & p95 latency" },
  { label: "Audit Ledger", href: "/admin/audit", desc: "Chained SHA-256 verification log" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [platformOpen, setPlatformOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const navLinks = [
    { label: "Benchmarks", href: "/evals" },
    { label: "Docs", href: "/docs" },
    { label: "Pricing", href: "/pricing" },
    { label: "Company", href: "/about" },
  ];

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-[var(--background)]/92 backdrop-blur-sm border-b border-[var(--rule)]">
      <nav className="w-full px-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between h-20">
          {/* Minimal Coral Dot + Wordmark */}
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)] transition-transform group-hover:scale-125" />
            <span className="text-[17px] font-display font-medium tracking-tight text-[var(--foreground)]">
              NexusGuard
            </span>
          </Link>

          {/* Quiet Right Navigation + Circular Theme Toggle */}
          <div className="hidden md:flex items-center gap-7">
            <div className="relative" onMouseLeave={() => setPlatformOpen(false)}>
              <button
                type="button"
                className="flex items-center gap-1 py-2 text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                onMouseEnter={() => setPlatformOpen(true)}
                onClick={() => setPlatformOpen(!platformOpen)}
              >
                <span>Platform</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {platformOpen && (
                <div
                  className="absolute top-full right-0 mt-1 w-80 p-1.5 bg-[var(--card-bg)] border border-[var(--rule)] rounded-xl shadow-2xl z-50"
                  onMouseEnter={() => setPlatformOpen(true)}
                  onMouseLeave={() => setPlatformOpen(false)}
                >
                  {PLATFORM_SUBMENU.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setPlatformOpen(false)}
                      className="flex flex-col gap-0.5 px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] transition-colors"
                    >
                      <span className="text-sm font-medium text-[var(--foreground)]">
                        {item.label}
                      </span>
                      <span className="text-xs text-[var(--foreground-muted)]">
                        {item.desc}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-2 text-sm transition-colors",
                    active
                      ? "text-[var(--foreground)] font-medium"
                      : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-1/2 -translate-x-1/2 bottom-0 h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                  )}
                </Link>
              );
            })}

            <Link
              href="/login"
              className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
            >
              Sign in
            </Link>

            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-full bg-[var(--foreground)] text-[var(--background)] text-xs font-medium hover:opacity-85 transition-opacity"
            >
              Console
            </Link>

            <ThemeToggle variant="icon" />
          </div>

          <div className="flex md:hidden items-center gap-2.5">
            <ThemeToggle variant="icon" />
            <button
              type="button"
              className={cn(
                "p-2 border border-[var(--rule)] rounded-full text-[var(--foreground)] cursor-pointer"
              )}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--rule)] bg-[var(--card-bg)] px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 gap-1">
            {[
              { label: "Command Center", href: "/dashboard" },
              { label: "Benchmarks", href: "/evals" },
              { label: "Docs", href: "/docs" },
              { label: "Pricing", href: "/pricing" },
              { label: "Company", href: "/about" },
              { label: "Sign in", href: "/login" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
