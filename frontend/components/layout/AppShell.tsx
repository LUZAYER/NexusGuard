"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { clsx } from "clsx";
import {
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Globe,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useAuth, PRESET_USERS, OperatorPreset } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getTransactions } from "@/lib/api";

interface BreadcrumbSegment {
  label: string;
  href?: string;
}

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Command Center",
  "/monitoring/transactions": "Transaction Intelligence",
  "/intelligence/walletguard": "WalletGuard — Account Takeover",
  "/intelligence/unified": "ScamShield — Network Intelligence",
  "/intelligence/network": "Graph Forensics",
  "/investigations": "AI Investigation Workspace",
  "/investigations/cases": "Cases & Workflows",
  "/analytics/models": "Model Governance",
  "/evals": "Evaluation Manifest",
  "/sessions": "AgentOps & Observability",
  "/admin/audit": "Audit Trail",
  "/settings": "System Settings",
};

function useBreadcrumbs(): BreadcrumbSegment[] {
  const pathname = usePathname();
  if (ROUTE_TITLES[pathname]) {
    return [
      { label: "NexusGuard", href: "/dashboard" },
      { label: ROUTE_TITLES[pathname], href: pathname },
    ];
  }

  const segments = pathname.split("/").filter(Boolean);
  const crumbs: BreadcrumbSegment[] = [
    { label: "NexusGuard", href: "/dashboard" },
  ];
  let path = "";
  for (const seg of segments) {
    path += `/${seg}`;
    const label = seg
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ label, href: path });
  }
  return crumbs;
}

interface AlertItem {
  id: string;
  title: string;
  subtitle: string;
  severity: "critical" | "high" | "medium";
  time: string;
  href: string;
}

const severityLabel: Record<AlertItem["severity"], { glyph: string; cls: string }> = {
  critical: { glyph: "◆", cls: "text-[var(--vermilion-text)]" },
  high: { glyph: "▲", cls: "text-[var(--brass-text)]" },
  medium: { glyph: "●", cls: "text-[var(--verdigris-text)]" },
};

interface AppShellProps {
  onMenuClick?: () => void;
}

export function AppShell({ onMenuClick }: AppShellProps) {
  const router = useRouter();
  const crumbs = useBreadcrumbs();
  const { user, logout, quickLogin } = useAuth();
  const { lang, setLang } = useLanguage();

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [operatorSwitchOpen, setOperatorSwitchOpen] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    const handler = () => {
      setAlertsOpen(false);
      setUserMenuOpen(false);
      setOperatorSwitchOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getTransactions({ risk_level: "critical", limit: 4 })
      .then((res) => {
        if (cancelled) return;
        const items = res?.items || [];
        if (items.length > 0) {
          setAlerts(
            items.slice(0, 4).map((tx: any) => {
              const code = tx.code || tx.transaction_code || tx.id;
              const score = tx.risk_score ?? tx.overall_risk ?? 0;
              const ts = tx.occurred_at || tx.timestamp;
              return {
                id: code,
                title: `${code} · Risk ${Number(score).toFixed(1)}`,
                subtitle: `৳${Number(tx.amount || 0).toLocaleString()} · ${tx.primary_signal || tx.txn_type || "MFS Rail"}`,
                severity: Number(score) >= 85 ? "critical" : "high",
                time: ts
                  ? new Date(ts).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Recent",
                href: `/monitoring/transactions/${code}`,
              };
            })
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent("nexusguard:open-command-palette"));
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const handleOperatorSwitch = async (preset: OperatorPreset) => {
    await quickLogin(preset);
    setOperatorSwitchOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--background)] px-5 lg:px-8 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded-lg border border-[var(--rule)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav className="flex min-w-0 items-center gap-2 text-sm" aria-label="Breadcrumb">
          {crumbs.map((crumb, i) => (
            <React.Fragment key={crumb.href ?? i}>
              {i > 0 && (
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--foreground-muted)]" />
              )}
              {crumb.href && i < crumbs.length - 1 ? (
                <Link
                  href={crumb.href}
                  className="truncate text-sm font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={openCommandPalette}
          className="hidden sm:flex items-center gap-3 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] px-3.5 py-2 text-[13px] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[var(--card-border-hover)] transition-colors cursor-pointer"
          aria-label="Open global command palette"
        >
          <Search className="h-4 w-4 text-[var(--accent-primary)]" />
          <span className="hidden md:inline">Search TXN, wallet, case...</span>
          <span className="md:hidden">Search...</span>
          <kbd className="rounded border border-[var(--rule)] bg-[var(--background)] px-1.5 py-0.5 font-mono text-xs text-[var(--foreground)]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={openCommandPalette}
          className="sm:hidden p-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>

        <ThemeToggle variant="icon" />

        <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              setAlertsOpen((x) => !x);
              setUserMenuOpen(false);
            }}
            aria-label="Notification center"
            className="relative px-2.5 py-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[var(--card-border-hover)] transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="font-mono text-xs font-semibold text-[var(--vermilion-text)] tabular-nums">
                {alerts.length}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 top-10 z-50 w-80 sm:w-96 rounded-lg border border-[var(--rule)] bg-[var(--background)] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--card-bg)] flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground)]">
                  Priority Alerts
                </span>
                <span className="font-mono text-xs px-2 py-0.5 border border-[var(--vermilion)] text-[var(--vermilion-text)] rounded-lg">
                  ◆ {alerts.length} Critical
                </span>
              </div>

              <div className="divide-y divide-[var(--rule)] max-h-80 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center font-mono text-xs text-[var(--foreground-muted)]">
                    No critical alerts in queue.
                  </div>
                ) : (
                  alerts.map((alert) => {
                    const sev = severityLabel[alert.severity];
                    return (
                      <Link
                        key={alert.id}
                        href={alert.href}
                        onClick={() => setAlertsOpen(false)}
                        className="flex items-start gap-2.5 px-4 py-3 hover:bg-[var(--surface-hover)] transition-colors"
                      >
                        <span className={clsx("mt-0.5 font-mono text-xs shrink-0", sev.cls)}>
                          {sev.glyph}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[var(--foreground)] font-mono truncate">
                              {alert.title}
                            </span>
                            <span className="text-xs font-mono text-[var(--foreground-muted)] shrink-0 tabular-nums">
                              {alert.time}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--foreground-muted)] mt-0.5 truncate">
                            {alert.subtitle}
                          </p>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-[var(--rule)] bg-[var(--card-bg)] flex items-center justify-between">
                <Link
                  href="/alerts"
                  onClick={() => setAlertsOpen(false)}
                  className="font-mono text-xs text-[var(--brass-text)] hover:underline flex items-center gap-1"
                >
                  Open Triage Queue
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  href="/monitoring/transactions?risk_level=critical"
                  onClick={() => setAlertsOpen(false)}
                  className="font-mono text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                >
                  All Critical
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((x) => !x);
              setAlertsOpen(false);
              setOperatorSwitchOpen(false);
            }}
            aria-label="User profile and operator switcher"
            className="flex items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] pl-1.5 pr-2.5 py-1 hover:border-[var(--brass)] transition-colors cursor-pointer"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--background)] border border-[var(--brass)] text-xs font-medium text-[var(--brass-text)] font-mono">
              {user?.avatar ||
                (user?.full_name
                  ? user.full_name.substring(0, 2).toUpperCase()
                  : "OP")}
            </div>
            <span className="hidden md:inline text-xs font-medium text-[var(--foreground)] max-w-[110px] truncate">
              {user?.full_name || "Operator"}
            </span>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-10 z-50 w-72 rounded-lg border border-[var(--rule)] bg-[var(--background)] overflow-hidden">
              <div className="border-b border-[var(--rule)] px-4 py-3 bg-[var(--card-bg)]">
                <p className="text-xs font-semibold text-[var(--foreground)] truncate">
                  {user?.full_name || "Operator"}
                </p>
                <p className="text-xs font-mono text-[var(--foreground-muted)] truncate">
                  {user?.email || "operator@nexusguard.local"}
                </p>
                <span className="inline-block mt-1.5 rounded-lg border border-[var(--brass)] px-1.5 py-0.5 font-mono text-xs text-[var(--brass-text)]">
                  {user?.role_display_name || user?.role || "Administrator"}
                </span>
              </div>

              <div className="px-3 pt-2.5">
                <button
                  type="button"
                  onClick={() => setOperatorSwitchOpen((x) => !x)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] text-xs font-medium text-[var(--foreground)] hover:border-[var(--brass)] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--brass-text)]" />
                    {lang === "bn"
                      ? "অপারেটর পরিবর্তন করুন"
                      : "Switch Active Operator"}
                  </span>
                  <ChevronRight
                    className={clsx(
                      "h-3.5 w-3.5 transition-transform",
                      operatorSwitchOpen && "rotate-90"
                    )}
                  />
                </button>
              </div>

              {operatorSwitchOpen && (
                <div className="p-1.5 space-y-0.5 bg-[var(--card-bg)] mx-3 mt-1.5 rounded-lg border border-[var(--rule)]">
                  {Object.entries(PRESET_USERS).map(([key, u]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleOperatorSwitch(key as OperatorPreset)}
                      className={clsx(
                        "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer",
                        user?.email === u.email
                          ? "bg-[var(--background)] text-[var(--brass-text)] font-medium border border-[var(--brass)]"
                          : "text-[var(--foreground-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs">{u.full_name}</p>
                        <p className="truncate text-xs opacity-80">
                          {u.role_display_name}
                        </p>
                      </div>
                      {user?.email === u.email && (
                        <Check className="h-3.5 w-3.5 text-[var(--brass-text)] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              <ul className="p-1.5 mt-1 divide-y divide-[var(--rule)]">
                {[
                  {
                    icon: User,
                    label: lang === "bn" ? "অপারেটর প্রোফাইল" : "Operator Profile",
                    href: "/profile",
                  },
                  {
                    icon: Settings,
                    label: lang === "bn" ? "সিস্টেম সেটিংস" : "System Settings",
                    href: "/settings",
                  },
                  {
                    icon: HelpCircle,
                    label: lang === "bn" ? "ডকুমেন্টেশন" : "Documentation",
                    href: "/docs",
                  },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--foreground-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] transition-colors"
                    >
                      <item.icon className="h-3.5 w-3.5" />
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-[var(--vermilion-text)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {lang === "bn" ? "সাইন আউট" : "Sign out"}
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
