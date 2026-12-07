'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { clsx } from 'clsx';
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
} from 'lucide-react';
import { useAuth, PRESET_USERS, OperatorPreset } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getTransactions } from '@/lib/api';

interface BreadcrumbSegment {
  label: string;
  href?: string;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Command Center',
  '/monitoring/transactions': 'Transaction Intelligence',
  '/intelligence/walletguard': 'WalletGuard — Account Takeover',
  '/intelligence/unified': 'ScamShield — Network Intelligence',
  '/intelligence/network': 'Graph Forensics',
  '/investigations': 'AI Investigation Workspace',
  '/investigations/cases': 'Cases & Workflows',
  '/analytics/models': 'Model Governance',
  '/sessions': 'AgentOps & Observability',
  '/admin/audit': 'Audit Trail',
  '/settings': 'System Settings',
};

function useBreadcrumbs(): BreadcrumbSegment[] {
  const pathname = usePathname();
  if (ROUTE_TITLES[pathname]) {
    return [
      { label: 'NexusGuard', href: '/dashboard' },
      { label: ROUTE_TITLES[pathname], href: pathname },
    ];
  }

  const segments = pathname.split('/').filter(Boolean);
  const crumbs: BreadcrumbSegment[] = [{ label: 'NexusGuard', href: '/dashboard' }];
  let path = '';
  for (const seg of segments) {
    path += `/${seg}`;
    const label = seg
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ label, href: path });
  }
  return crumbs;
}

interface AlertItem {
  id: string;
  title: string;
  subtitle: string;
  severity: 'critical' | 'high' | 'medium';
  time: string;
  href: string;
}

const severityDot: Record<AlertItem['severity'], string> = {
  critical: 'bg-[#E5534B]',
  high: 'bg-[#E3B341]',
  medium: 'bg-[#45BFE8]',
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
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getTransactions({ risk_level: 'critical', limit: 4 })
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
                subtitle: `৳${Number(tx.amount || 0).toLocaleString()} · ${tx.primary_signal || tx.txn_type || 'MFS Rail'}`,
                severity: Number(score) >= 85 ? 'critical' : 'high',
                time: ts ? new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
                href: `/monitoring/transactions/${code}`,
              };
            })
          );
        }
      })
      .catch(() => {
        // Keep empty alert state silently if request fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('nexusguard:open-command-palette'));
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleOperatorSwitch = async (preset: OperatorPreset) => {
    await quickLogin(preset);
    setOperatorSwitchOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--card-border)] bg-[var(--background-secondary)]/95 px-4 md:px-6 backdrop-blur-md z-30 transition-colors">
      {/* Left: mobile menu + breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-1.5 rounded-[8px] text-[var(--foreground-muted)] hover:text-[var(--foreground)] lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav className="flex min-w-0 items-center gap-1.5 text-xs md:text-sm" aria-label="Breadcrumb">
          {crumbs.map((crumb, i) => (
            <React.Fragment key={crumb.href ?? i}>
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--foreground-muted)]/60" />}
              {crumb.href && i < crumbs.length - 1 ? (
                <Link
                  href={crumb.href}
                  className="truncate text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="truncate font-semibold text-[var(--foreground)]">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right: Command Palette search trigger, status, notifications, user menu */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={openCommandPalette}
          className="hidden sm:flex items-center gap-3 rounded-[10px] border border-[var(--card-border)] bg-[var(--background-tertiary)] px-3 py-1.5 text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[var(--card-border-hover)] transition-colors cursor-pointer"
          aria-label="Open global command palette"
        >
          <Search className="h-3.5 w-3.5 text-[#38D9A9]" />
          <span className="hidden md:inline">Search transactions, wallets, modules...</span>
          <span className="md:hidden">Search...</span>
          <kbd className="rounded-[5px] border border-[var(--card-border)] bg-[var(--background-secondary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--foreground-muted)]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={openCommandPalette}
          className="sm:hidden p-2 rounded-[9px] border border-[var(--card-border)] bg-[var(--background-tertiary)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>

        <ThemeToggle variant="icon" />

        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          className="hidden md:inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--card-border)] bg-[var(--background-tertiary)] px-2.5 py-1.5 text-xs font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
          title="Toggle English / বাংলা"
        >
          <Globe className="h-3.5 w-3.5 text-[#45BFE8]" />
          <span className="font-mono text-[11px]">{lang === 'en' ? 'EN' : 'বাং'}</span>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 rounded-[9px] border border-[#38D9A9]/25 bg-[#38D9A9]/10 px-2.5 py-1 text-[11px] font-mono text-[#38D9A9]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38D9A9]" />
          LIVE TELEMETRY
        </div>

        {/* Notifications */}
        <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              setAlertsOpen((x) => !x);
              setUserMenuOpen(false);
            }}
            aria-label="Notification center"
            className="relative p-2 rounded-[9px] border border-[var(--card-border)] bg-[var(--background-tertiary)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[var(--card-border-hover)] transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#E5534B]" />
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 top-11 z-50 w-80 sm:w-96 rounded-[12px] border border-[var(--card-border)] bg-[#0D1118] shadow-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--card-border)] bg-[#121923] flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--foreground)]">
                  Priority Risk Alerts
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E5534B]/15 text-[#F47067] border border-[#E5534B]/25">
                  {alerts.length} Critical
                </span>
              </div>

              <div className="divide-y divide-[var(--card-border)] max-h-80 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[var(--foreground-muted)]">
                    No active critical queue alerts right now.
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <Link
                      key={alert.id}
                      href={alert.href}
                      onClick={() => setAlertsOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-white/[0.04] transition-colors"
                    >
                      <span
                        className={clsx(
                          'mt-1.5 h-2 w-2 rounded-full shrink-0',
                          severityDot[alert.severity]
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--foreground)] font-mono truncate">
                            {alert.title}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--foreground-muted)] shrink-0">
                            {alert.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--foreground-muted)] mt-0.5 truncate">
                          {alert.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-[var(--card-border)] bg-[#080B10] flex items-center justify-between">
                <Link
                  href="/alerts"
                  onClick={() => setAlertsOpen(false)}
                  className="text-xs font-medium text-[#38D9A9] hover:underline flex items-center gap-1"
                >
                  Open Alert Triage Queue
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  href="/monitoring/transactions?risk_level=critical"
                  onClick={() => setAlertsOpen(false)}
                  className="text-[11px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                >
                  View all
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Operator Switcher */}
        <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((x) => !x);
              setAlertsOpen(false);
              setOperatorSwitchOpen(false);
            }}
            aria-label="User profile and operator switcher"
            className="flex items-center gap-2 rounded-[9px] border border-[var(--card-border)] bg-[var(--background-tertiary)] pl-1.5 pr-2.5 py-1 hover:border-[var(--card-border-hover)] transition-colors cursor-pointer"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#38D9A9]/15 border border-[#38D9A9]/30 text-[11px] font-semibold text-[#38D9A9] font-mono">
              {user?.avatar || (user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'OP')}
            </div>
            <span className="hidden md:inline text-xs font-medium text-[var(--foreground)] max-w-[110px] truncate">
              {user?.full_name || 'Operator'}
            </span>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-11 z-50 w-72 rounded-[12px] border border-[var(--card-border)] bg-[#0D1118] shadow-2xl overflow-hidden">
              <div className="border-b border-[var(--card-border)] px-4 py-3 bg-[#121923]">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-[9px] bg-[#38D9A9]/15 border border-[#38D9A9]/30 flex items-center justify-center text-xs font-semibold text-[#38D9A9] font-mono">
                    {user?.avatar || 'OP'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--foreground)] truncate">
                      {user?.full_name || 'Operator'}
                    </p>
                    <p className="text-[10px] text-[var(--foreground-muted)] truncate">
                      {user?.email || 'operator@nexusguard.local'}
                    </p>
                    <span className="inline-block mt-1 rounded-[5px] bg-[#45BFE8]/12 border border-[#45BFE8]/25 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-[#45BFE8]">
                      {user?.role_display_name || user?.role || 'Administrator'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-3 pt-2.5">
                <button
                  type="button"
                  onClick={() => setOperatorSwitchOpen((x) => !x)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[9px] bg-[#121923] border border-[var(--card-border)] text-xs font-medium text-[var(--foreground)] hover:border-[#38D9A9]/40 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#38D9A9]" />
                    {lang === 'bn' ? 'অপারেটর পরিবর্তন করুন' : 'Switch Active Operator'}
                  </span>
                  <ChevronRight
                    className={clsx('h-3.5 w-3.5 transition-transform', operatorSwitchOpen && 'rotate-90')}
                  />
                </button>
              </div>

              {operatorSwitchOpen && (
                <div className="p-2 space-y-1 bg-[#080B10] mx-3 mt-1.5 rounded-[9px] border border-[var(--card-border)]">
                  {Object.entries(PRESET_USERS).map(([key, u]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleOperatorSwitch(key as OperatorPreset)}
                      className={clsx(
                        'w-full flex items-center justify-between px-2.5 py-1.5 rounded-[7px] text-left text-xs transition-colors cursor-pointer',
                        user?.email === u.email
                          ? 'bg-[#38D9A9]/15 text-[#38D9A9] font-semibold'
                          : 'text-[var(--foreground-muted)] hover:bg-white/[0.04] hover:text-[var(--foreground)]'
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">{u.full_name}</p>
                        <p className="truncate text-[10px] opacity-75">{u.role_display_name}</p>
                      </div>
                      {user?.email === u.email && (
                        <Check className="h-3.5 w-3.5 text-[#38D9A9] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              <ul className="p-1.5 mt-1">
                {[
                  { icon: User, label: lang === 'bn' ? 'অপারেটর প্রোফাইল' : 'Operator Profile', href: '/profile' },
                  { icon: Settings, label: lang === 'bn' ? 'সিস্টেম সেটিংস' : 'System Settings', href: '/settings' },
                  { icon: HelpCircle, label: lang === 'bn' ? 'ডকুমেন্টেশন' : 'Documentation', href: '/docs' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-medium text-[var(--foreground-muted)] hover:bg-white/[0.04] hover:text-[var(--foreground)] transition-colors"
                    >
                      <item.icon className="h-3.5 w-3.5" />
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="mt-1 border-t border-[var(--card-border)] pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-medium text-[#F47067] hover:bg-[#E5534B]/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {lang === 'bn' ? 'সাইন আউট' : 'Sign out'}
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
