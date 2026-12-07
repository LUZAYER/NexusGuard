'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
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
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface NavItem {
  label: string;
  labelBn?: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeTone?: 'mint' | 'cyan' | 'red' | 'amber';
  requiredPermission?: string;
  matchPrefixes?: string[];
}

const PRIMARY_NAV: NavItem[] = [
  {
    label: 'Command Center',
    labelBn: 'কমান্ড সেন্টার',
    href: '/dashboard',
    icon: LayoutDashboard,
    badge: 'Live',
    badgeTone: 'mint',
  },
  {
    label: 'Transaction Intelligence',
    labelBn: 'লেনদেন গোয়েন্দা',
    href: '/monitoring/transactions',
    icon: Activity,
    matchPrefixes: ['/monitoring/transactions'],
  },
  {
    label: 'WalletGuard — Account Takeover',
    labelBn: 'ওয়ালেটগার্ড এটিও',
    href: '/intelligence/walletguard',
    icon: ShieldCheck,
    badge: 'ATO',
    badgeTone: 'red',
  },
  {
    label: 'ScamShield — Network Intelligence',
    labelBn: 'স্ক্যামশিল্ড ইন্টেলিজেন্স',
    href: '/intelligence/unified',
    icon: ShieldAlert,
    badge: 'FRAML',
    badgeTone: 'cyan',
  },
  {
    label: 'Graph Forensics',
    labelBn: 'গ্রাফ ফরেনসিক্স',
    href: '/intelligence/network',
    icon: GitBranch,
  },
  {
    label: 'AI Investigation Workspace',
    labelBn: 'এআই তদন্ত ওয়ার্কস্পেস',
    href: '/investigations',
    icon: FileSearch,
    matchPrefixes: ['/investigations'],
    // Note: /investigations/cases matches Cases below
  },
  {
    label: 'Cases & Workflows',
    labelBn: 'কেস ও ওয়ার্কফ্লো',
    href: '/investigations/cases',
    icon: Briefcase,
    matchPrefixes: ['/investigations/cases'],
  },
  {
    label: 'Model Governance',
    labelBn: 'মডেল গভর্নেন্স',
    href: '/analytics/models',
    icon: Cpu,
    requiredPermission: 'models:read',
    matchPrefixes: ['/analytics/models', '/governance'],
  },
  {
    label: 'AgentOps & Observability',
    labelBn: 'এজেন্টঅপস ও ট্রেস',
    href: '/sessions',
    icon: Bot,
    matchPrefixes: ['/sessions', '/traces', '/agents', '/observability', '/evals', '/costs', '/integrations'],
  },
  {
    label: 'Audit Trail',
    labelBn: 'অডিট ট্রেইল',
    href: '/admin/audit',
    icon: Lock,
    requiredPermission: 'audit:read',
  },
  {
    label: 'System Settings',
    labelBn: 'সিস্টেম সেটিংস',
    href: '/settings',
    icon: Settings,
    matchPrefixes: ['/settings'],
  },
];

const SECONDARY_NAV: NavItem[] = [
  { label: 'Customer 360° CRM', labelBn: 'গ্রাহক ৩৬০°', href: '/intelligence/customers', icon: UserCheck },
  { label: 'Alert Triage Queue', labelBn: 'সতর্কতা সারি', href: '/alerts', icon: Bell },
  { label: 'Sanctions & PEP', labelBn: 'নিষেধাজ্ঞা ও পিইপি', href: '/compliance/sanctions', icon: Search },
  { label: 'KYC & Identity', labelBn: 'কেওয়াইসি', href: '/compliance/kyc', icon: UserCheck },
  { label: 'Regulatory Calendar', labelBn: 'বিএফআইইউ ক্যালেন্ডার', href: '/compliance/regulatory-calendar', icon: Calendar },
  { label: 'Risk Register', labelBn: 'ঝুঁকি রেজিস্টার', href: '/governance/risk-register', icon: Scale, requiredPermission: 'audit:read' },
  { label: 'Operators & RBAC', labelBn: 'অপারেটর ও ভূমিকা', href: '/admin/users', icon: Users, requiredPermission: 'users:manage' },
  { label: 'Database Explorer', labelBn: 'ডেটাবেস এক্সপ্লোরার', href: '/admin/database', icon: Database, requiredPermission: 'system:db' },
  { label: 'Banking Connectors', labelBn: 'কানেক্টরস', href: '/admin/integrations', icon: Layers, requiredPermission: 'users:manage' },
];

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === '/investigations') {
    return pathname === '/investigations';
  }
  if (item.href === '/dashboard') {
    return pathname === '/dashboard';
  }
  if (item.matchPrefixes) {
    return item.matchPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function badgeClasses(tone?: NavItem['badgeTone']) {
  switch (tone) {
    case 'red':
      return 'bg-[#E5534B]/14 text-[#F47067] border border-[#E5534B]/28';
    case 'amber':
      return 'bg-[#E3B341]/14 text-[#E3B341] border border-[#E3B341]/28';
    case 'cyan':
      return 'bg-[#45BFE8]/14 text-[#45BFE8] border border-[#45BFE8]/28';
    case 'mint':
    default:
      return 'bg-[#38D9A9]/14 text-[#38D9A9] border border-[#38D9A9]/28';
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
      const saved = localStorage.getItem('nexusguard_sidebar_collapsed');
      if (saved === 'true') setCollapsed(true);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('nexusguard_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage failures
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

  // Auto-open secondary drawer if currently on a secondary route
  useEffect(() => {
    if (visibleSecondary.some((item) => isItemActive(item, pathname))) {
      setEnterpriseOpen(true);
    }
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const renderSidebarBody = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full w-full flex-col bg-[var(--background-secondary)] border-r border-[var(--card-border)] transition-all duration-200 select-none">
        {/* Brand Header */}
        <div
          className={clsx(
            'flex h-14 shrink-0 items-center border-b border-[var(--card-border)]',
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          )}
        >
          <Link
            href="/dashboard"
            onClick={isMobile ? onMobileClose : undefined}
            className="flex items-center gap-2.5 min-w-0"
            title="NexusGuard Command Center"
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--card-bg)] border border-[var(--card-border)] p-1 shrink-0">
              <Image
                src="/logo.png"
                alt="NexusGuard"
                width={24}
                height={24}
                className="object-contain"
                priority
              />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
                    Nexus<span className="text-[#38D9A9]">Guard</span>
                  </span>
                  <span className="rounded-[5px] bg-[#38D9A9]/12 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-[#38D9A9] border border-[#38D9A9]/25">
                    INTEL
                  </span>
                </div>
                <p className="text-[10px] text-[var(--foreground-muted)] truncate">
                  Financial Crime Command
                </p>
              </div>
            )}
          </Link>

          {!isMobile && !isCompact && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-[8px] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={onMobileClose}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-[8px] text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCompact && (
          <div className="px-2 pt-2.5 flex justify-center">
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-full flex items-center justify-center py-1.5 rounded-[8px] border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[#38D9A9] hover:border-[#38D9A9]/30 transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          <div>
            {!isCompact && (
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                Intelligence Command
              </div>
            )}
            <ul className="space-y-0.5">
              {visiblePrimary.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item, pathname);
                const label = lang === 'bn' && item.labelBn ? item.labelBn : item.label;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={isMobile ? onMobileClose : undefined}
                      title={label}
                      className={clsx(
                        'group flex items-center rounded-[10px] text-xs font-medium transition-colors border',
                        isCompact ? 'justify-center p-2.5' : 'justify-between gap-2.5 px-2.5 py-2',
                        active
                          ? 'bg-[#38D9A9]/10 text-[#38D9A9] border-[#38D9A9]/25 font-semibold'
                          : 'text-[var(--foreground-muted)] border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]'
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={clsx(
                            'h-4 w-4 shrink-0 transition-colors',
                            active
                              ? 'text-[#38D9A9]'
                              : 'text-[var(--foreground-muted)] group-hover:text-[var(--foreground)]'
                          )}
                        />
                        {!isCompact && <span className="truncate">{label}</span>}
                      </div>
                      {!isCompact && item.badge && (
                        <span
                          className={clsx(
                            'shrink-0 rounded-[5px] px-1.5 py-0.5 text-[9px] font-mono font-semibold',
                            badgeClasses(item.badgeTone)
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Enterprise & Compliance Drawer */}
          {!isCompact && visibleSecondary.length > 0 && (
            <div className="pt-2 border-t border-[var(--card-border)]">
              <button
                type="button"
                onClick={() => setEnterpriseOpen((x) => !x)}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              >
                <span>Compliance &amp; Admin</span>
                {enterpriseOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>

              {enterpriseOpen && (
                <ul className="mt-1 space-y-0.5">
                  {visibleSecondary.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item, pathname);
                    const label = lang === 'bn' && item.labelBn ? item.labelBn : item.label;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={isMobile ? onMobileClose : undefined}
                          className={clsx(
                            'flex items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-xs font-medium transition-colors border',
                            active
                              ? 'bg-[#45BFE8]/10 text-[#45BFE8] border-[#45BFE8]/25 font-semibold'
                              : 'text-[var(--foreground-muted)] border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]'
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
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

        {/* Operator Profile Footer */}
        <div className="shrink-0 border-t border-[var(--card-border)] p-2.5 space-y-2">
          {!isCompact && <ThemeToggle variant="full" />}
          <Link
            href="/profile"
            onClick={isMobile ? onMobileClose : undefined}
            title={user?.full_name || 'Operator Profile'}
            className={clsx(
              'flex items-center rounded-[10px] hover:bg-[var(--surface-hover)] transition-colors border border-transparent hover:border-[var(--card-border)]',
              isCompact ? 'justify-center p-1.5' : 'gap-2.5 p-2'
            )}
          >
            <div className="h-8 w-8 shrink-0 rounded-[9px] bg-[#38D9A9]/15 border border-[#38D9A9]/30 flex items-center justify-center text-xs font-semibold text-[#38D9A9] font-mono">
              {user?.avatar || (user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'OP')}
            </div>
            {!isCompact && (
              <>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[var(--foreground)]">
                    {user?.full_name || 'Operator'}
                  </div>
                  <div className="truncate text-[10px] text-[var(--foreground-muted)] font-mono">
                    {user?.role_display_name || user?.role || 'Administrator'}
                  </div>
                </div>
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-[var(--foreground-muted)]" />
              </>
            )}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent collapsible rail */}
      <aside
        className={clsx(
          'hidden lg:flex shrink-0 transition-[width] duration-200',
          collapsed ? 'lg:w-[68px]' : 'lg:w-[260px]'
        )}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] lg:hidden"
            onClick={onMobileClose}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[268px] lg:hidden">
            {renderSidebarBody(true)}
          </aside>
        </>
      )}
    </>
  );
}
