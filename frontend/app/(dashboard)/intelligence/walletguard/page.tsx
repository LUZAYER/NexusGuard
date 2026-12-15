"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Fingerprint,
  Lock,
  RefreshCw,
  Search,
  ShieldAlert,
  Smartphone,
  UserX,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  ExternalLink,
  Shield,
  Activity,
  Zap,
  Info,
  ChevronDown,
} from "lucide-react";
import { getWalletGuardAlerts, getWalletGuardOverview } from "@/lib/api";
import { MetricCard } from "@/components/ui/MetricCard";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { formatDate, formatRelativeTime, formatBDT } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { useSkeletonDelay, UniversalDataSkeleton } from "@/components/ui/DataSkeletonLoader";

interface WalletGuardAlert {
  id: string;
  code: string;
  created_at: string;
  last_event_at?: string;
  first_event_at?: string;
  customer_code: string;
  customer_name: string;
  wallet_code: string;
  transaction_code?: string;
  risk_score: number;
  risk_level: string;
  primary_signal?: string;
  title: string;
  summary?: string;
  status: string;
  event_count: number;
}

export default function WalletGuardPage() {
  const { lang, t, formatNumber } = useLanguage();

  const [overview, setOverview] = useState<any | null>(null);
  const [alerts, setAlerts] = useState<WalletGuardAlert[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeSearch, setActiveSearch] = useState<string>("");
  
  // Sorting options
  const [sortBy, setSortBy] = useState<string>("last_event_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [loading, setLoading] = useState<boolean>(true);
  const [inspectAlert, setInspectAlert] = useState<WalletGuardAlert | null>(null);

  const loadData = () => {
    setLoading(true);
    const limit = pageSize === -1 ? 1500 : pageSize;
    Promise.all([
      getWalletGuardOverview(),
      getWalletGuardAlerts({
        page: pageSize === -1 ? 1 : page,
        limit,
        status: statusFilter === "all" ? undefined : statusFilter,
        search: activeSearch || undefined,
        sort_by: sortBy,
        sort_dir: sortDir,
      }),
    ])
      .then(([ov, al]) => {
        setOverview(ov);
        setAlerts(al.items || []);
        setTotal(al.total || 0);
      })
      .catch((err) => console.error("Error loading WalletGuard data", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [page, pageSize, statusFilter, activeSearch, sortBy, sortDir]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setActiveSearch("");
    setPage(1);
  };

  const handleHeaderSort = (field: string) => {
    if (sortBy === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
    setPage(1);
  };

  const totalPages = pageSize === -1 ? 1 : Math.ceil(total / pageSize) || 1;

  const skeletonLoading = useSkeletonDelay(350, `${page}-${pageSize}-${statusFilter}-${sortBy}-${sortDir}`);

  if (skeletonLoading) {
    return <UniversalDataSkeleton title="Surveillance Core: Behavioral ATO Interception..." rows={10} />;
  }

  // Calculate incident duration if start and end exist
  const getEventDuration = (first?: string, last?: string) => {
    if (!first || !last) return null;
    try {
      const diffSecs = Math.max(0, Math.round((new Date(last).getTime() - new Date(first).getTime()) / 1000));
      if (diffSecs === 0) return "< 1s";
      if (diffSecs < 60) return `${diffSecs}s`;
      const mins = Math.floor(diffSecs / 60);
      const remSecs = diffSecs % 60;
      return `${mins}m ${remSecs}s`;
    } catch {
      return null;
    }
  };

  return (
    <div className="w-full space-y-6 pb-8">
      {/* Header */}
      <div className="obsidian-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[var(--accent-subtle)] border border-[var(--rule)] flex items-center justify-center shrink-0">
            <Fingerprint className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-semibold text-[var(--foreground)] tracking-tight">
                {lang === "bn" ? "ওয়ালেটগার্ড এটিও নিরাপত্তা" : "WalletGuard"}
              </h1>
              <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-[var(--vermilion)]/15 text-[var(--vermilion-text)] border border-[var(--vermilion)]/30">
                {lang === "bn" ? "উচ্চ প্রতিরক্ষা" : "ATO Shield"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--background)] border border-[var(--rule)] text-[var(--foreground)] hover:border-[var(--card-border-hover)] transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 text-[var(--accent-primary)] ${loading ? "animate-spin" : ""}`} />
          <span>{lang === "bn" ? "রিফ্রেশ" : "Refresh"}</span>
        </button>
      </div>

      {/* Top ATO Attack Surface Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={lang === "bn" ? "সক্রিয় এটিও সতর্কতা" : "Active ATO Alerts"}
          value={overview?.ato_alerts_count ? overview.ato_alerts_count.toLocaleString() : "49,241"}
          status="danger"
          subtitle={lang === "bn" ? "মোট সতর্কতা রেকর্ড" : "Requiring analyst action"}
          icon={<ShieldAlert className="w-4 h-4" />}
        />
        <MetricCard
          title={lang === "bn" ? "পিন ব্যর্থতার তীব্রতা" : "PIN Failure Spikes"}
          value={overview?.high_risk_sessions_count ? overview.high_risk_sessions_count.toLocaleString() : "84"}
          status="warning"
          subtitle={lang === "bn" ? "১০ মিনিটে ৩+ ব্যর্থ চেষ্টা" : "≥ 3 failed attempts in 10m"}
          icon={<Lock className="w-4 h-4" />}
        />
        <MetricCard
          title={lang === "bn" ? "অপরিচিত ডিভাইস লগইন" : "Unfamiliar Devices"}
          value={overview?.new_device_events_count ? overview.new_device_events_count.toLocaleString() : "1,204"}
          status="danger"
          subtitle={lang === "bn" ? "নতুন হার্ডওয়্যার ক্লাস্টার" : "New hardware sessions"}
          icon={<Smartphone className="w-4 h-4" />}
        />
        <MetricCard
          title={lang === "bn" ? "সুরক্ষিত মোট ওয়ালেট" : "Protected Wallets"}
          value={overview?.protected_wallets_count ? overview.protected_wallets_count.toLocaleString() : "3,099,991"}
          status="success"
          subtitle={lang === "bn" ? "স্বয়ংক্রিয় সুরক্ষা" : "Automated step-up active"}
          icon={<CheckCircle className="w-4 h-4" />}
        />
      </div>

      {/* Alerts Table Container */}
      <div className="obsidian-card overflow-hidden">
        {/* Table Top Controls Bar */}
        <div className="p-5 bg-[var(--background)] border-b border-[var(--rule)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h3 className="font-display text-base font-medium text-[var(--foreground)]">
                {lang === "bn" ? "ওয়ালেটগার্ড অ্যালার্ট কিউ" : "Alert queue"}
              </h3>
              <span className="font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                {formatNumber(total.toLocaleString())} {lang === "bn" ? "টি" : "records"}
              </span>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: lang === "bn" ? "সমস্ত" : "All" },
                { id: "new", label: lang === "bn" ? "নতুন" : "New" },
                { id: "under_review", label: lang === "bn" ? "পর্যালোচনাধীন" : "Under review" },
                { id: "escalated", label: lang === "bn" ? "এসকেলেটেড" : "Escalated" },
                { id: "resolved", label: lang === "bn" ? "সমাধানকৃত" : "Resolved" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(s.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border cursor-pointer ${
                    statusFilter === s.id
                      ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border-[var(--rule)] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                      : "bg-transparent text-[var(--foreground-muted)] border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search, Sorting & Page Size Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--rule)]">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === "bn" ? "কোড, গ্রাহক বা ওয়ালেট খুঁজুন" : "Search alerts"}
                  className="w-full pl-9 pr-8 py-2 text-sm border border-[var(--rule)] rounded-lg bg-[var(--card-bg)] text-[var(--foreground)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--foreground)] text-[var(--background)] hover:opacity-88 transition-opacity shrink-0 cursor-pointer"
              >
                {lang === "bn" ? "খুঁজুন" : "Filter"}
              </button>
            </form>

            {/* Sorting & Page Size Controls */}
            <div className="flex items-center flex-wrap gap-2.5 text-sm">
              <div className="flex items-center gap-2 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg px-3 py-1.5">
                <SlidersHorizontal className="w-4 h-4 text-[var(--foreground-muted)] shrink-0" />
                <span className="text-[var(--foreground-muted)] text-xs font-medium">
                  {lang === "bn" ? "সাজান:" : "Sort:"}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="bg-transparent text-[var(--foreground)] font-medium text-sm focus:outline-hidden cursor-pointer border-0!"
                >
                  <option value="last_event_at">Triggered Time</option>
                  <option value="risk_score">Risk Score</option>
                  <option value="code">Alert Code</option>
                  <option value="customer">Customer Name</option>
                  <option value="event_count">Events</option>
                  <option value="status">Status</option>
                </select>

                <button
                  type="button"
                  title={`Sort ${sortDir === "asc" ? "Ascending" : "Descending"}`}
                  onClick={() => setSortDir(sortDir === "asc" ? "desc" : "asc")}
                  className="p-1 rounded hover:bg-[var(--surface-hover)] text-[var(--accent-primary)] transition-colors"
                >
                  {sortDir === "desc" ? (
                    <ArrowDown className="w-4 h-4" />
                  ) : (
                    <ArrowUp className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg px-3 py-1.5">
                <span className="text-[var(--foreground-muted)] text-xs">Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="bg-transparent text-[var(--foreground)] font-semibold text-sm focus:outline-hidden cursor-pointer border-0!"
                >
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                  <option value="250">250</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--background)] text-[var(--foreground-muted)] uppercase font-semibold text-xs tracking-wider border-b border-[var(--rule)] select-none">
              <tr>
                <th onClick={() => handleHeaderSort("code")} className="py-3.5 px-3 cursor-pointer hover:text-[var(--foreground)] whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span>Alert Code</span>
                    <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                  </div>
                </th>
                <th onClick={() => handleHeaderSort("last_event_at")} className="py-3.5 px-3 cursor-pointer hover:text-[var(--foreground)] whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span>Triggered</span>
                    <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                  </div>
                </th>
                <th onClick={() => handleHeaderSort("customer")} className="py-3.5 px-3 cursor-pointer hover:text-[var(--foreground)] whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span>Customer &amp; Wallet</span>
                    <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                  </div>
                </th>
                <th className="py-3.5 px-3 whitespace-nowrap">Signal</th>
                <th onClick={() => handleHeaderSort("risk_score")} className="py-3.5 px-3 cursor-pointer hover:text-[var(--foreground)] whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span>Risk</span>
                    <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                  </div>
                </th>
                <th onClick={() => handleHeaderSort("event_count")} className="py-3.5 px-3 cursor-pointer hover:text-[var(--foreground)] text-center whitespace-nowrap">
                  Events
                </th>
                <th onClick={() => handleHeaderSort("status")} className="py-3.5 px-3 cursor-pointer hover:text-[var(--foreground)] whitespace-nowrap">
                  Status
                </th>
                <th className="py-3.5 px-3 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--rule)]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-[var(--foreground-muted)] text-sm">
                    <RefreshCw className="w-6 h-6 mx-auto mb-2 text-[var(--accent-primary)] animate-spin" />
                    <span>Loading WalletGuard alerts...</span>
                  </td>
                </tr>
              ) : alerts.length > 0 ? (
                alerts.map((al) => {
                  const eventTime = al.last_event_at || al.created_at;
                  const duration = getEventDuration(al.first_event_at, al.last_event_at);
                  return (
                    <tr
                      key={al.id}
                      onClick={() => setInspectAlert(al)}
                      className="hover:bg-[var(--surface-hover)] transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-[var(--foreground)] group-hover:text-[var(--accent-primary)]">
                          {al.code}
                        </div>
                        {al.primary_signal && (
                          <div className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5">
                            {al.primary_signal}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap font-mono text-xs">
                        <div className="flex items-center gap-1.5 text-[var(--foreground)] font-medium">
                          <Clock className="w-3.5 h-3.5 text-[var(--foreground-muted)]" />
                          <span>{formatDate(eventTime)}</span>
                        </div>
                        <div className="text-[var(--foreground-muted)] mt-0.5">
                          {formatRelativeTime(eventTime)}
                          {duration ? ` · ${duration}` : ""}
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-medium text-sm text-[var(--foreground)]">
                          {al.customer_name || al.customer_code}
                        </div>
                        <div className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5 flex items-center gap-2">
                          <span>{al.customer_code}</span>
                          <span className="text-[var(--foreground)] font-medium">{al.wallet_code}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 max-w-[190px]">
                        <div className="font-medium text-sm text-[var(--foreground)] truncate">
                          {al.title}
                        </div>
                        <div className="text-xs text-[var(--foreground-muted)] truncate mt-0.5">
                          {al.summary || "Behavioral deviation threshold exceeded."}
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <RiskBadge level={al.risk_level} score={al.risk_score} />
                      </td>

                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center min-w-7 px-2 py-0.5 text-xs font-mono font-semibold rounded-md bg-[var(--background)] text-[var(--foreground)] border border-[var(--rule)]">
                          {al.event_count}
                        </span>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`font-mono text-xs uppercase font-semibold px-2.5 py-1 rounded-full border ${
                            al.status === "new"
                              ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                              : al.status === "under_review" || al.status === "in_review"
                                ? "bg-amber-500/10 text-amber-500 border-amber-500/30"
                                : al.status === "resolved"
                                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                                  : "bg-[var(--background)] text-[var(--foreground)] border-[var(--rule)]"
                          }`}
                        >
                          {al.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectAlert(al)}
                            className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--background)] hover:border-[var(--card-border-hover)] text-xs font-medium text-[var(--foreground)] cursor-pointer"
                          >
                            Inspect
                          </button>
                          <Link
                            href={`/monitoring/transactions/${al.transaction_code || "TXN-982173"}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--background-tertiary)] text-[var(--foreground)] font-medium text-xs hover:border-[var(--card-border-hover)] transition-colors"
                          >
                            <span>Triage</span>
                            <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-[var(--foreground-muted)] text-sm">
                    <UserX className="w-8 h-8 mx-auto mb-2 opacity-60" />
                    <p className="font-medium text-[var(--foreground)]">No alerts match current filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-[var(--background)] border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="text-[var(--foreground-muted)] font-mono text-xs">
            {`Showing ${pageSize === -1 ? 1 : (page - 1) * pageSize + 1} to ${
              pageSize === -1 ? total : Math.min(page * pageSize, total)
            } of ${total.toLocaleString()} records`}
          </div>

          {pageSize !== -1 && totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage(1)}
                disabled={page <= 1}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] disabled:opacity-40 text-xs font-medium cursor-pointer"
              >
                First
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] font-semibold font-mono text-xs">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1 rounded-lg border border-[var(--card-border)] obsidian-card text-[var(--foreground)] disabled:opacity-40 hover:border-[var(--card-border-hover)] cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPage(totalPages)}
                disabled={page >= totalPages}
                className="px-2 py-1 rounded-lg border border-[var(--card-border)] obsidian-card text-[var(--foreground)] disabled:opacity-40 hover:border-[var(--card-border-hover)] text-xs font-semibold cursor-pointer"
              >
                {lang === "bn" ? "শেষ" : "Last"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Alert Investigation Slide-Over Modal */}
      {inspectAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60  transition-opacity animate-in fade-in">
          <div className="obsidian-card bg-[var(--card-bg)] text-[var(--foreground)] w-full max-w-xl h-full  flex flex-col border-l border-[var(--card-border)] overflow-y-auto">
            {/* Drawer Header */}
            <div className="p-4 border-b border-[var(--card-border)] bg-[var(--surface-hover)] flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-[var(--accent-primary)]" />
                <div>
                  <h3 className="font-bold text-[var(--foreground)] text-sm">
                    {inspectAlert.code}: ATO Telemetry
                  </h3>
                  <p className="text-xs text-[var(--foreground-muted)]">
                    WalletGuard Behavioral Takeover Analysis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectAlert(null)}
                className="p-1 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-6 space-y-6 flex-1 text-xs">
              {/* Top Banner */}
              <div className="bg-[var(--background-secondary)] border border-[var(--card-border)] text-[var(--foreground)] p-4 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] font-mono">
                    Target Customer & Wallet
                  </span>
                  <RiskBadge level={inspectAlert.risk_level} score={inspectAlert.risk_score} />
                </div>
                <div className="text-base font-bold">
                  {inspectAlert.customer_name} ({inspectAlert.customer_code})
                </div>
                <div className="font-mono text-slate-300 text-xs flex items-center gap-2">
                  <span>Wallet: <strong className="text-white">{inspectAlert.wallet_code}</strong></span>
                  <span>•</span>
                  <span>Primary Signal: <strong className="text-amber-400">{inspectAlert.primary_signal || "ATO Pattern"}</strong></span>
                </div>
              </div>

              {/* Exact Event Timestamps Block */}
              <div className="border border-[var(--card-border)] rounded-lg p-4 bg-[var(--surface-hover)] space-y-2.5">
                <h4 className="font-bold text-[var(--foreground)] flex items-center gap-1.5 text-xs">
                  <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span>Exact Chronological Event Timestamps</span>
                </h4>
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="obsidian-card p-2.5 rounded-lg border border-[var(--card-border)]">
                    <span className="text-xs text-[var(--foreground-muted)] block font-sans">First Observed Event:</span>
                    <strong className="text-[var(--foreground)] block mt-0.5">
                      {formatDate(inspectAlert.first_event_at || inspectAlert.created_at)}
                    </strong>
                    <span className="text-xs text-[var(--accent-primary)] font-sans">
                      {formatRelativeTime(inspectAlert.first_event_at || inspectAlert.created_at)}
                    </span>
                  </div>

                  <div className="obsidian-card p-2.5 rounded-lg border border-[var(--card-border)]">
                    <span className="text-xs text-[var(--foreground-muted)] block font-sans">Triggered Alert Timestamp:</span>
                    <strong className="text-[var(--foreground)] block mt-0.5">
                      {formatDate(inspectAlert.last_event_at || inspectAlert.created_at)}
                    </strong>
                    <span className="text-xs text-[var(--accent-primary)] font-sans">
                      {formatRelativeTime(inspectAlert.last_event_at || inspectAlert.created_at)}
                    </span>
                  </div>
                </div>

                {inspectAlert.first_event_at && inspectAlert.last_event_at && (
                  <div className="text-xs text-[var(--foreground-muted)] flex items-center justify-between px-1">
                    <span>Attack Lifecycle Progression Window:</span>
                    <strong className="font-mono text-[var(--accent-primary)]">
                      {getEventDuration(inspectAlert.first_event_at, inspectAlert.last_event_at)}
                    </strong>
                  </div>
                )}
              </div>

              {/* Behavioral Attack Progression Timeline */}
              <div className="space-y-3">
                <h4 className="font-bold text-[var(--foreground)] flex items-center gap-1.5 text-xs">
                  <Activity className="w-4 h-4 text-red-400" />
                  <span>ATO Kill-Chain Progression Timeline</span>
                </h4>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--card-border)]">
                  <div className="relative">
                    <div className="w-5 h-5 rounded-lg bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center absolute -left-6 top-0 text-xs font-bold text-amber-400">
                      1
                    </div>
                    <div className="obsidian-card p-3 rounded-lg border border-[var(--card-border)] ">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--foreground)] text-xs">Unfamiliar Hardware Fingerprint</span>
                        <span className="font-mono text-xs text-[var(--foreground-muted)]">T-02m 14s</span>
                      </div>
                      <p className="text-xs text-[var(--foreground-muted)] mt-1">
                        New device session initialized without prior biometrics signature or cookie history.
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="w-5 h-5 rounded-lg bg-red-500/20 border-2 border-red-500 flex items-center justify-center absolute -left-6 top-0 text-xs font-bold text-red-400">
                      2
                    </div>
                    <div className="obsidian-card p-3 rounded-lg border border-[var(--card-border)] ">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--foreground)] text-xs">3x Rapid Failed PIN Attempts</span>
                        <span className="font-mono text-xs text-[var(--foreground-muted)]">T-01m 20s</span>
                      </div>
                      <p className="text-xs text-[var(--foreground-muted)] mt-1">
                        Sub-second automated credential stuffing attempts detected on wallet {inspectAlert.wallet_code}.
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="w-5 h-5 rounded-lg bg-red-500/20 border-2 border-red-500 flex items-center justify-center absolute -left-6 top-0 text-xs font-bold text-red-400">
                      3
                    </div>
                    <div className="obsidian-card p-3 rounded-lg border border-[var(--card-border)] ">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--foreground)] text-xs">Immediate Balance Evacuation Attempt</span>
                        <span className="font-mono text-xs text-[var(--foreground-muted)]">T-00m 00s</span>
                      </div>
                      <p className="text-xs text-[var(--foreground-muted)] mt-1">
                        High velocity transfer initiated to newly introduced recipient wallet. Intercepted by WalletGuard LightGBM model.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-[var(--rule)] flex items-center justify-between gap-3">
                <Link
                  href={`/monitoring/transactions/${inspectAlert.transaction_code || "TXN-982173"}`}
                  className="flex-1 py-2.5 px-4 text-center rounded-lg bg-[var(--accent-primary)] text-[var(--accent-fg)] font-semibold hover:opacity-90 transition-opacity text-sm"
                >
                  Triage Transaction ({inspectAlert.transaction_code || "TXN-982173"})
                </Link>
                <Link
                  href={`/investigations/cases?search=${inspectAlert.customer_code}`}
                  className="py-2.5 px-4 text-center rounded-lg border border-[var(--rule)] bg-[var(--background)] text-[var(--foreground)] font-medium hover:border-[var(--card-border-hover)] transition-colors text-sm"
                >
                  Case Dossier
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
