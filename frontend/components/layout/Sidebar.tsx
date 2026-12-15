"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  Activity,
  Bell,
  Bot,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronRight,
  Cpu,
  Database,
  FileSearch,
  GitBranch,
  Layers,
  LayoutDashboard,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface NavItem {
  label: string;
  labelBn?: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeTone?: "verdigris" | "brass" | "vermilion";
  requiredPermission?: string;
  matchPrefixes?: string[];
}

const PRIMARY_NAV: NavItem[] = [
  {
    label: "Command Center",
    labelBn: "কমান্ড সেন্টার",
    href: "/dashboard",
    icon: LayoutDashboard,
    badgeTone: "verdigris",
  },
  {
    label: "Transactions",
    labelBn: "লেনদেন গোয়েন্দা",
    href: "/monitoring/transactions",
    icon: Activity,
    matchPrefixes: ["/monitoring/transactions"],
  },
  {
    label: "WalletGuard",
    labelBn: "ওয়ালেটগার্ড",
    href: "/intelligence/walletguard",
    icon: ShieldCheck,
    badgeTone: "vermilion",
  },
  {
    label: "ScamShield",
    labelBn: "স্ক্যামশিল্ড",
    href: "/intelligence/unified",
    icon: ShieldAlert,
    badgeTone: "brass",
  },
  {
    label: "Graph Forensics",
    labelBn: "গ্রাফ ফরেনসিক্স",
    href: "/intelligence/network",
    icon: GitBranch,
  },
  {
    label: "AI Investigations",
    labelBn: "এআই তদন্ত",
    href: "/investigations",
    icon: FileSearch,
    matchPrefixes: ["/investigations"],
  },
  {
    label: "Cases & SLA",
    labelBn: "কেস ও ওয়ার্কফ্লো",
    href: "/investigations/cases",
    icon: Briefcase,
    matchPrefixes: ["/investigations/cases"],
  },
  {
    label: "Model Governance",
    labelBn: "মডেল গভর্নেন্স",
    href: "/analytics/models",
    icon: Cpu,
    requiredPermission: "models:read",
    matchPrefixes: ["/analytics/models", "/governance", "/evals"],
  },
  {
    label: "AgentOps",
    labelBn: "এজেন্টঅপস",
    href: "/sessions",
    icon: Bot,
    matchPrefixes: [
      "/sessions",
      "/traces",
      "/agents",
      "/observability",
      "/costs",
      "/integrations",
    ],
  },
  {
    label: "Audit Trail",
    labelBn: "অডিট ট্রেইল",
    href: "/admin/audit",
    icon: Lock,
    requiredPermission: "audit:read",
  },
  {
    label: "Settings",
    labelBn: "সিস্টেম সেটিংস",
    href: "/settings",
    icon: Settings,
    matchPrefixes: ["/settings"],
  },
];

const SECONDARY_NAV: NavItem[] = [
  { label: "Customer 360° CRM", labelBn: "গ্রাহক ৩৬০°", href: "/intelligence/customers", icon: UserCheck },
  { label: "Alert Triage Queue", labelBn: "সতর্কতা সারি", href: "/alerts", icon: Bell },
  { label: "Sanctions & PEP", labelBn: "নিষেধাজ্ঞা ও পিইপি", href: "/compliance/sanctions", icon: Search },
  { label: "KYC & Identity", labelBn: "কেওয়াইসি", href: "/compliance/kyc", icon: UserCheck },
  { label: "Regulatory Calendar", labelBn: "বিএফআইইউ ক্যালেন্ডার", href: "/compliance/regulatory-calendar", icon: Calendar },
  { label: "Risk Register", labelBn: "ঝুঁকি রেজিস্টার", href: "/governance/risk-register", icon: Scale, requiredPermission: "audit:read" },
  { label: "Operators & RBAC", labelBn: "অপারেটর ও ভূমিকা", href: "/admin/users", icon: Users, requiredPermission: "users:manage" },
  { label: "Database Explorer", labelBn: "ডেটাবেস এক্সপ্লোরার", href: "/admin/database", icon: Database, requiredPermission: "system:db" },
  { label: "Banking Connectors", labelBn: "কানেক্টরস", href: "/admin/integrations", icon: Layers, requiredPermission: "users:manage" },
];

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/investigations") return pathname === "/investigations";
  if (item.href === "/dashboard") return pathname === "/dashboard";
  if (item.matchPrefixes) {
    return item.matchPrefixes.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    );
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function badgeClasses(tone?: NavItem["badgeTone"]) {
  switch (tone) {
    case "vermilion":
      return "text-[var(--vermilion-text)] border border-[var(--vermilion)]";
    case "brass":
      return "text-[var(--brass-text)] border border-[var(--brass)]";
    case "verdigris":
    default:
      return "text-[var(--verdigris-text)] border border-[var(--verdigris)]";
  }
}

export interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, hasPermission } = useAuth();
  const { lang } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [enterpriseOpen, setEnterpriseOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexusguard_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("nexusguard_sidebar_collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const visiblePrimary = PRIMARY_NAV.filter(
    (item) => !item.requiredPermission || hasPermission(item.requiredPermission)
  );
  const visibleSecondary = SECONDARY_NAV.filter(
    (item) => !item.requiredPermission || hasPermission(item.requiredPermission)
  );

  useEffect(() => {
    if (visibleSecondary.some((item) => isItemActive(item, pathname))) {
      setEnterpriseOpen(true);
    }
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const renderSidebarBody = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full w-full flex-col bg-[var(--background)] border-r border-[var(--rule)] select-none">
        <div
          className={clsx(
            "flex h-16 shrink-0 items-center border-b border-[var(--rule)]",
            isCompact ? "justify-center px-2" : "justify-between px-4"
          )}
        >
          <Link
            href="/dashboard"
            onClick={isMobile ? onMobileClose : undefined}
            className="flex items-center gap-2.5 min-w-0 group"
            title="NexusGuard Command Center"
          >
            <Image
              src="/logo.png"
              alt="NexusGuard"
              width={26}
              height={26}
              className="object-contain shrink-0"
              priority
            />
            {!isCompact && (
              <div className="min-w-0">
                <span className="font-display font-medium text-base tracking-tight text-[var(--foreground)] block leading-none">
                  NexusGuard
                </span>
              </div>
            )}
          </Link>

          {!isMobile && !isCompact && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={onMobileClose}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isCompact && (
          <div className="px-2 pt-3 flex justify-center">
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-full flex items-center justify-center py-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            {!isCompact && (
              <div className="px-3 mb-2 text-xs font-medium text-[var(--foreground-muted)]">
                Platform
              </div>
            )}
            <ul className="space-y-1">
              {visiblePrimary.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item, pathname);
                const label = lang === "bn" && item.labelBn ? item.labelBn : item.label;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={isMobile ? onMobileClose : undefined}
                      title={label}
                      className={clsx(
                        "group h-9 flex items-center rounded-lg text-[13.5px] transition-colors",
                        isCompact
                          ? "justify-center px-2"
                          : "justify-between gap-2.5 px-3",
                        active
                          ? "bg-[var(--background-tertiary)] text-[var(--foreground)] font-medium border border-[var(--rule)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                          : "text-[var(--foreground-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] border border-transparent"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          strokeWidth={1.5}
                          className={clsx(
                            "h-4 w-4 shrink-0",
                            active
                              ? "text-[var(--foreground)]"
                              : "text-[var(--foreground-muted)] group-hover:text-[var(--foreground)]"
                          )}
                        />
                        {!isCompact && <span className="truncate">{label}</span>}
                      </div>
                      {!isCompact && item.badgeTone && (
                        <span
                          className={clsx(
                            "h-1.5 w-1.5 rounded-full shrink-0",
                            item.badgeTone === "vermilion"
                              ? "bg-[var(--vermilion)]"
                              : item.badgeTone === "brass"
                                ? "bg-[var(--accent-amber)]"
                                : "bg-[var(--verdigris)]"
                          )}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {!isCompact && visibleSecondary.length > 0 && (
            <div className="pt-4 border-t border-[var(--rule)]">
              <button
                type="button"
                onClick={() => setEnterpriseOpen((x) => !x)}
                className="flex w-full items-center justify-between px-3 mb-2 py-1 text-xs font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              >
                <span>Compliance &amp; admin</span>
                {enterpriseOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
              </button>

              {enterpriseOpen && (
                <ul className="space-y-1">
                  {visibleSecondary.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item, pathname);
                    const label =
                      lang === "bn" && item.labelBn ? item.labelBn : item.label;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={isMobile ? onMobileClose : undefined}
                          className={clsx(
                            "h-9 flex items-center gap-2.5 rounded-lg px-3 text-[13.5px] transition-colors",
                            active
                              ? "bg-[var(--background-tertiary)] text-[var(--foreground)] font-medium border border-[var(--rule)]"
                              : "text-[var(--foreground-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] border border-transparent"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                          <span className="truncate">{label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </nav>
      </div>
    );
  };

  return (
    <>
      <aside
        className={clsx(
          "hidden lg:flex shrink-0 transition-[width] duration-200",
          collapsed ? "lg:w-[64px]" : "lg:w-[256px]"
        )}
      >
        {renderSidebarBody(false)}
      </aside>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-[var(--ink)]/80 lg:hidden"
            onClick={onMobileClose}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] lg:hidden">
            {renderSidebarBody(true)}
          </aside>
        </>
      )}
    </>
  );
}
