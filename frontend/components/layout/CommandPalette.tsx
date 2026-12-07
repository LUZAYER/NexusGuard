'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Bot,
  Briefcase,
  Cpu,
  Database,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  Lock,
  Network,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getTransactions, searchNetworkEntities, getCases } from '@/lib/api';

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: 'Navigation' | 'Compliance & Admin' | 'Transactions' | 'Entities' | 'Cases';
  icon: React.ElementType;
  requiredPermission?: string;
}

const STATIC_COMMANDS: PaletteItem[] = [
  { id: 'nav-cmd', title: 'Command Center', subtitle: 'Executive overview, live threats & system telemetry', href: '/dashboard', category: 'Navigation', icon: LayoutDashboard },
  { id: 'nav-txn', title: 'Transaction Intelligence', subtitle: 'Real-time transaction ledger, risk scoring & anomaly flags', href: '/monitoring/transactions', category: 'Navigation', icon: Activity },
  { id: 'nav-wg', title: 'WalletGuard — Account Takeover', subtitle: 'Behavioral biometrics, SIM swap & ATO prevention', href: '/intelligence/walletguard', category: 'Navigation', icon: ShieldCheck },
  { id: 'nav-scam', title: 'ScamShield — Network Intelligence', subtitle: 'Unified financial crime dossier & scam clustering', href: '/intelligence/unified', category: 'Navigation', icon: ShieldAlert },
  { id: 'nav-graph', title: 'Graph Forensics', subtitle: 'Multi-hop wallet topology & mule pathway explorer', href: '/intelligence/network', category: 'Navigation', icon: GitBranch },
  { id: 'nav-ai', title: 'AI Investigation Workspace', subtitle: '3-panel forensic dossier, graph canvas & AI synthesis', href: '/investigations', category: 'Navigation', icon: FileSearch },
  { id: 'nav-cases', title: 'Cases & Workflows', subtitle: 'Investigation lifecycle, evidence & Maker-Checker review', href: '/investigations/cases', category: 'Navigation', icon: Briefcase },
  { id: 'nav-models', title: 'Model Governance', subtitle: 'LightGBM, Isolation Forest, PSI drift & TreeSHAP', href: '/analytics/models', category: 'Navigation', icon: Cpu, requiredPermission: 'models:read' },
  { id: 'nav-agentops', title: 'AgentOps & Observability', subtitle: 'Agent sessions, execution traces, latency & tool calls', href: '/sessions', category: 'Navigation', icon: Bot },
  { id: 'nav-audit', title: 'Audit Trail', subtitle: 'Immutable signed cryptographic ledger', href: '/admin/audit', category: 'Navigation', icon: Lock, requiredPermission: 'audit:read' },
  { id: 'nav-settings', title: 'System Settings', subtitle: 'Workspace preferences, thresholds & API keys', href: '/settings', category: 'Navigation', icon: Settings },
  { id: 'ent-cust', title: 'Customer 360° CRM', subtitle: 'Unified customer identity & KYC profile directory', href: '/intelligence/customers', category: 'Compliance & Admin', icon: UserCheck },
  { id: 'ent-sanctions', title: 'Sanctions & PEP Screening', subtitle: 'Watchlist name matching & adverse media queue', href: '/compliance/sanctions', category: 'Compliance & Admin', icon: Search },
  { id: 'ent-kyc', title: 'KYC & Identity Lifecycle', subtitle: 'Customer verification tiers & periodic review', href: '/compliance/kyc', category: 'Compliance & Admin', icon: UserCheck },
  { id: 'ent-cal', title: 'Regulatory Calendar & STR', subtitle: 'BFIU reporting deadlines & submission tracker', href: '/compliance/regulatory-calendar', category: 'Compliance & Admin', icon: Network },
  { id: 'ent-risk', title: 'Institutional Risk Register', subtitle: 'Risk appetite thresholds & control effectiveness', href: '/governance/risk-register', category: 'Compliance & Admin', icon: ShieldAlert, requiredPermission: 'audit:read' },
  { id: 'ent-users', title: 'Operators & RBAC Matrix', subtitle: 'User access control & role clearance', href: '/admin/users', category: 'Compliance & Admin', icon: Users, requiredPermission: 'users:manage' },
  { id: 'ent-db', title: 'Database Explorer', subtitle: 'PostgreSQL 21.5M+ transaction schema browser', href: '/admin/database', category: 'Compliance & Admin', icon: Database, requiredPermission: 'system:db' },
];

export function CommandPalette() {
  const router = useRouter();
  const { hasPermission } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dynamicItems, setDynamicItems] = useState<PaletteItem[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nexusguard:open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nexusguard:open-command-palette', onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
      setSelectedIndex(0);
    } else {
      setQuery('');
      setDynamicItems([]);
    }
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      setDynamicItems([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      const results: PaletteItem[] = [];
      try {
        const [txnRes, entRes, caseRes] = await Promise.allSettled([
          getTransactions({ search: trimmed, limit: 4 }),
          searchNetworkEntities(trimmed),
          getCases({ page_size: 8 }),
        ]);

        if (txnRes.status === 'fulfilled' && txnRes.value?.items) {
          for (const tx of txnRes.value.items.slice(0, 4)) {
            const txCode = tx.code || tx.transaction_code || tx.id;
            const score = tx.risk_score ?? tx.overall_risk ?? 0;
            results.push({
              id: `txn-${txCode}`,
              title: `${txCode}`,
              subtitle: `৳${Number(tx.amount || 0).toLocaleString()} · Risk ${Number(score).toFixed(1)} (${tx.risk_level || 'low'})`,
              href: `/monitoring/transactions/${txCode}`,
              category: 'Transactions',
              icon: Activity,
            });
          }
        }

        if (entRes.status === 'fulfilled' && Array.isArray(entRes.value)) {
          for (const ent of entRes.value.slice(0, 4)) {
            const entObj = ent as any;
            const code = entObj.code || entObj.id || entObj.wallet_code;
            if (!code) continue;
            results.push({
              id: `ent-${code}`,
              title: `${code}`,
              subtitle: `${entObj.type || 'Entity'} · ${entObj.label || entObj.customer_name || 'Graph node'}`,
              href: `/intelligence/network?target=${encodeURIComponent(code)}`,
              category: 'Entities',
              icon: GitBranch,
            });
          }
        }

        if (caseRes.status === 'fulfilled') {
          const items = Array.isArray(caseRes.value) ? caseRes.value : caseRes.value?.items || [];
          const lower = trimmed.toLowerCase();
          for (const c of items) {
            const caseCode = c.code || c.case_code || `CASE-${c.id}`;
            const match =
              String(caseCode).toLowerCase().includes(lower) ||
              String(c.title || '').toLowerCase().includes(lower);
            if (match) {
              results.push({
                id: `case-${caseCode}`,
                title: `${caseCode}: ${c.title || 'Investigation Case'}`,
                subtitle: `${c.status || 'OPEN'} · Priority ${c.priority || 'HIGH'}`,
                href: `/investigations/cases/${caseCode}`,
                category: 'Cases',
                icon: Briefcase,
              });
            }
          }
        }
      } catch {
        // Ignore transient search errors in palette
      }

      if (!cancelled) {
        setDynamicItems(results);
        setSearching(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  const filteredItems = useMemo(() => {
    const allowedStatic = STATIC_COMMANDS.filter(
      (item) => !item.requiredPermission || hasPermission(item.requiredPermission)
    );
    const trimmed = query.trim().toLowerCase();
    const matchedStatic = !trimmed
      ? allowedStatic.slice(0, 11)
      : allowedStatic.filter(
          (item) =>
            item.title.toLowerCase().includes(trimmed) ||
            item.subtitle.toLowerCase().includes(trimmed) ||
            item.href.toLowerCase().includes(trimmed)
        );
    return [...dynamicItems, ...matchedStatic];
  }, [query, dynamicItems, hasPermission]);

  useEffect(() => {
    if (selectedIndex >= filteredItems.length) {
      setSelectedIndex(Math.max(0, filteredItems.length - 1));
    }
  }, [filteredItems.length, selectedIndex]);

  const navigateTo = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : 0
      );
    } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
      e.preventDefault();
      navigateTo(filteredItems[selectedIndex].href);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={() => setOpen(false)}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-[14px] bg-[#0D1118] border border-[var(--card-border)] shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--card-border)] bg-[#121923]">
          <Search className="w-4 h-4 text-[#38D9A9] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to workspace, transaction (TXN-), wallet (WAL-), or case..."
            className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] outline-none border-none"
          />
          {searching && (
            <span className="text-[10px] font-mono text-[#45BFE8] shrink-0">Searching...</span>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="p-1 rounded-[6px] text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[54vh] overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--foreground-muted)]">
              {searching
                ? 'Searching transactions, wallets, and investigation cases...'
                : 'No matching workspaces, transactions, entities, or cases found.'}
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => navigateTo(item.href)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#38D9A9]/12 border border-[#38D9A9]/30'
                      : 'border border-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-[#38D9A9]/15 border-[#38D9A9]/35 text-[#38D9A9]'
                          : 'bg-[#121923] border-[var(--card-border)] text-[var(--foreground-muted)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--foreground)] truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.05] text-[var(--foreground-muted)]">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--foreground-muted)] truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                      isSelected ? 'text-[#38D9A9] opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="px-4 py-2.5 bg-[#080B10] border-t border-[var(--card-border)] flex items-center justify-between text-[11px] text-[var(--foreground-muted)]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#121923] border border-[var(--card-border)] font-mono text-[10px]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#121923] border border-[var(--card-border)] font-mono text-[10px]">
                ↵
              </kbd>{' '}
              Open
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#121923] border border-[var(--card-border)] font-mono text-[10px]">
                Esc
              </kbd>{' '}
              Close
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#38D9A9]">NexusGuard Command Palette</span>
        </div>
      </div>
    </div>
  );
}
