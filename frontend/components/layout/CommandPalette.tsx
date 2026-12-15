"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getTransactions, searchNetworkEntities, getCases } from "@/lib/api";

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category:
    | "Navigation"
    | "Compliance & Admin"
    | "Transactions"
    | "Entities"
    | "Cases";
  icon: React.ElementType;
  requiredPermission?: string;
}

const STATIC_COMMANDS: PaletteItem[] = [
  { id: "nav-cmd", title: "Command Center", subtitle: "Triage queue, live telemetry & oversight", href: "/dashboard", category: "Navigation", icon: LayoutDashboard },
  { id: "nav-txn", title: "Transaction Intelligence", subtitle: "Ruled ledger, SHAP risk drivers & drawer", href: "/monitoring/transactions", category: "Navigation", icon: Activity },
  { id: "nav-wg", title: "WalletGuard — Account Takeover", subtitle: "Device anomalies, SIM swaps & session cadence", href: "/intelligence/walletguard", category: "Navigation", icon: ShieldCheck },
  { id: "nav-scam", title: "ScamShield — Network Intelligence", subtitle: "Unified AML & mule network dossier", href: "/intelligence/unified", category: "Navigation", icon: ShieldAlert },
  { id: "nav-graph", title: "Graph Forensics", subtitle: "Multi-hop wallet topology & cycle explorer", href: "/intelligence/network", category: "Navigation", icon: GitBranch },
  { id: "nav-ai", title: "AI Investigation Workspace", subtitle: "Three-pane case board, evidence & dossier", href: "/investigations", category: "Navigation", icon: FileSearch },
  { id: "nav-cases", title: "Cases & Workflows", subtitle: "Maker-Checker custody & SLA queues", href: "/investigations/cases", category: "Navigation", icon: Briefcase },
  { id: "nav-models", title: "Model Governance", subtitle: "LightGBM, Isolation Forest, PSI drift & SHAP", href: "/analytics/models", category: "Navigation", icon: Cpu, requiredPermission: "models:read" },
  { id: "nav-evals", title: "Synthetic Benchmarks (/evals)", subtitle: "Temporal holdout and evaluation manifests", href: "/evals", category: "Navigation", icon: Cpu },
  { id: "nav-agentops", title: "AgentOps & Observability", subtitle: "Agent execution traces, latency & tool calls", href: "/sessions", category: "Navigation", icon: Bot },
  { id: "nav-audit", title: "Audit Trail", subtitle: "Chained SHA-256 regulatory ledger", href: "/admin/audit", category: "Navigation", icon: Lock, requiredPermission: "audit:read" },
  { id: "nav-settings", title: "System Settings", subtitle: "Preferences, thresholds & API keys", href: "/settings", category: "Navigation", icon: Settings },
  { id: "ent-cust", title: "Customer 360° CRM", subtitle: "Customer identity & KYC profile directory", href: "/intelligence/customers", category: "Compliance & Admin", icon: UserCheck },
  { id: "ent-sanctions", title: "Sanctions & PEP Screening", subtitle: "Watchlist name matching queue", href: "/compliance/sanctions", category: "Compliance & Admin", icon: Search },
  { id: "ent-kyc", title: "KYC & Identity Lifecycle", subtitle: "Verification tiers & periodic review", href: "/compliance/kyc", category: "Compliance & Admin", icon: UserCheck },
  { id: "ent-cal", title: "Regulatory Calendar & STR", subtitle: "BFIU reporting deadlines & STR tracker", href: "/compliance/regulatory-calendar", category: "Compliance & Admin", icon: Network },
  { id: "ent-risk", title: "Institutional Risk Register", subtitle: "Risk appetite thresholds & controls", href: "/governance/risk-register", category: "Compliance & Admin", icon: ShieldAlert, requiredPermission: "audit:read" },
  { id: "ent-users", title: "Operators & RBAC Matrix", subtitle: "User access control & role clearance", href: "/admin/users", category: "Compliance & Admin", icon: Users, requiredPermission: "users:manage" },
  { id: "ent-db", title: "Database Explorer", subtitle: "PostgreSQL schema & query inspector", href: "/admin/database", category: "Compliance & Admin", icon: Database, requiredPermission: "system:db" },
];

export function CommandPalette() {
  const router = useRouter();
  const { hasPermission } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dynamicItems, setDynamicItems] = useState<PaletteItem[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("nexusguard:open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("nexusguard:open-command-palette", onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
      setSelectedIndex(0);
    } else {
      setQuery("");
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

        if (txnRes.status === "fulfilled" && txnRes.value?.items) {
          for (const tx of txnRes.value.items.slice(0, 4)) {
            const txCode = tx.code || tx.transaction_code || tx.id;
            const score = tx.risk_score ?? tx.overall_risk ?? 0;
            results.push({
              id: `txn-${txCode}`,
              title: `${txCode}`,
              subtitle: `৳${Number(tx.amount || 0).toLocaleString()} · Risk ${Number(score).toFixed(1)} (${tx.risk_level || "low"})`,
              href: `/monitoring/transactions/${txCode}`,
              category: "Transactions",
              icon: Activity,
            });
          }
        }

        if (entRes.status === "fulfilled" && Array.isArray(entRes.value)) {
          for (const ent of entRes.value.slice(0, 4)) {
            const entObj = ent as any;
            const code = entObj.code || entObj.id || entObj.wallet_code;
            if (!code) continue;
            results.push({
              id: `ent-${code}`,
              title: `${code}`,
              subtitle: `${entObj.type || "Entity"} · ${entObj.label || entObj.customer_name || "Graph node"}`,
              href: `/intelligence/network?target=${encodeURIComponent(code)}`,
              category: "Entities",
              icon: GitBranch,
            });
          }
        }

        if (caseRes.status === "fulfilled") {
          const items = Array.isArray(caseRes.value)
            ? caseRes.value
            : caseRes.value?.items || [];
          const lower = trimmed.toLowerCase();
          for (const c of items) {
            const caseCode = c.code || c.case_code || `CASE-${c.id}`;
            const match =
              String(caseCode).toLowerCase().includes(lower) ||
              String(c.title || "").toLowerCase().includes(lower);
            if (match) {
              results.push({
                id: `case-${caseCode}`,
                title: `${caseCode}: ${c.title || "Investigation Case"}`,
                subtitle: `${c.status || "OPEN"} · Priority ${c.priority || "HIGH"}`,
                href: `/investigations/cases/${caseCode}`,
                category: "Cases",
                icon: Briefcase,
              });
            }
          }
        }
      } catch {
        // ignore transient search failures
      }

      if (!cancelled) {
        setDynamicItems(results);
        setSearching(false);
      }
    }, 220);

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
      ? allowedStatic.slice(0, 12)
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
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredItems.length ? (prev + 1) % filteredItems.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredItems.length
          ? (prev - 1 + filteredItems.length) % filteredItems.length
          : 0
      );
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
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
        className="fixed inset-0 bg-[var(--ink)]/80"
        onClick={() => setOpen(false)}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-lg bg-[var(--background)] border border-[var(--rule)] overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--rule)] bg-[var(--card-bg)]">
          <Search className="w-4 h-4 text-[var(--brass-text)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to module, transaction (TXN-), wallet (WAL-), or case..."
            className="w-full bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] outline-none border-none"
          />
          {searching && (
            <span className="text-xs font-mono text-[var(--brass-text)] shrink-0">
              Searching...
            </span>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="p-1 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[54vh] overflow-y-auto divide-y divide-[var(--rule)]">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center font-mono text-xs text-[var(--foreground-muted)]">
              {searching
                ? "Querying transactions, wallets, and cases..."
                : "No matching modules, transactions, or cases."}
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
                  className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[var(--card-bg)] border-l-2 border-l-[var(--brass)]"
                      : "hover:bg-[var(--surface-hover)] border-l-2 border-l-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected
                          ? "text-[var(--brass-text)]"
                          : "text-[var(--foreground-muted)]"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-[var(--foreground)] truncate">
                          {item.title}
                        </span>
                        <span className="text-xs font-mono px-1.5 py-0.2 border border-[var(--rule)] text-[var(--foreground-muted)] rounded-lg">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--foreground-muted)] truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? "text-[var(--brass-text)]" : "opacity-0"
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-[var(--card-bg)] border-t border-[var(--rule)] flex items-center justify-between font-mono text-xs text-[var(--foreground-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
          <span className="text-[var(--brass-text)]">NexusGuard Index</span>
        </div>
      </div>
    </div>
  );
}
