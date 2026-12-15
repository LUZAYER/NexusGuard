"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Layers,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
} from "lucide-react";
import { getTransactions, getTransaction } from "@/lib/api";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { RiskScoreBar } from "@/components/ui/RiskScoreBar";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { EvidenceCard } from "@/components/ui/EvidenceCard";
import { formatBDT, formatDate } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { useSkeletonDelay, TransactionsTableSkeleton } from "@/components/ui/DataSkeletonLoader";

function TransactionsMonitoringContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t, formatNumber } = useLanguage();

  const querySearch = searchParams.get("search") || "";
  const queryCustomer = searchParams.get("customer_code") || "";
  const queryRisk = searchParams.get("risk_level") || "all";
  const querySortBy = searchParams.get("sort_by") || "occurred_at";
  const querySortDir = (searchParams.get("sort_dir") as "asc" | "desc") || "desc";

  const [transactions, setTransactions] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [riskLevel, setRiskLevel] = useState<string>(queryRisk);
  const [searchInput, setSearchInput] = useState<string>(querySearch || queryCustomer);
  const [activeSearch, setActiveSearch] = useState<string>(querySearch || queryCustomer);
  
  // Sorting state
  const [sortBy, setSortBy] = useState<string>(querySortBy);
  const [sortDir, setSortDir] = useState<"asc" | "desc">(querySortDir);

  const [loading, setLoading] = useState<boolean>(true);
  const [density, setDensity] = useState<"compact" | "comfortable">("compact");
  const [drawerTxCode, setDrawerTxCode] = useState<string | null>(null);
  const [drawerDetail, setDrawerDetail] = useState<any | null>(null);
  const [drawerLoading, setDrawerLoading] = useState<boolean>(false);
  const initialSkeleton = useSkeletonDelay(400);

  const openQuickInspector = async (tx: any) => {
    const code = tx.code || tx.transaction_code || tx.id;
    setDrawerTxCode(code);
    setDrawerDetail(tx);
    setDrawerLoading(true);
    try {
      const full = await getTransaction(code);
      if (full) setDrawerDetail(full);
    } catch {
      // Keep summary data if full detail fetch fails
    } finally {
      setDrawerLoading(false);
    }
  };

  // Sync state if URL query params change
  useEffect(() => {
    const s = querySearch || queryCustomer;
    setSearchInput(s);
    setActiveSearch(s);
    setRiskLevel(queryRisk);
    if (querySortBy) setSortBy(querySortBy);
    if (querySortDir) setSortDir(querySortDir);
    setPage(1);
  }, [querySearch, queryCustomer, queryRisk, querySortBy, querySortDir]);

  // Load transactions data whenever dependencies change
  useEffect(() => {
    setLoading(true);
    getTransactions({
      page,
      page_size: pageSize,
      risk_level: riskLevel === "all" ? undefined : riskLevel,
      search: activeSearch || undefined,
      sort_by: sortBy,
      sort_dir: sortDir,
    })
      .then((data) => {
        setTransactions(data.items || []);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        console.error("Error loading transactions", err);
      })
      .finally(() => setLoading(false));
  }, [page, riskLevel, activeSearch, pageSize, sortBy, sortDir]);

  const updateUrl = (newParams: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (activeSearch) params.set("search", activeSearch);
    if (riskLevel && riskLevel !== "all") params.set("risk_level", riskLevel);
    if (sortBy && sortBy !== "occurred_at") params.set("sort_by", sortBy);
    if (sortDir && sortDir !== "desc") params.set("sort_dir", sortDir);

    Object.entries(newParams).forEach(([k, v]) => {
      if (v === undefined || v === "" || v === "all") {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    });

    const qs = params.toString();
    router.push(`/monitoring/transactions${qs ? `?${qs}` : ""}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchInput);
    setPage(1);
    updateUrl({ search: searchInput || undefined });
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
    updateUrl({ search: undefined, customer_code: undefined });
  };

  const handleRiskChange = (tier: string) => {
    setRiskLevel(tier);
    setPage(1);
    updateUrl({ risk_level: tier === "all" ? undefined : tier });
  };

  const handleHeaderSort = (colKey: string) => {
    let nextDir: "asc" | "desc" = "desc";
    if (sortBy === colKey) {
      nextDir = sortDir === "desc" ? "asc" : "desc";
    } else {
      nextDir = colKey === "customer" || colKey === "code" || colKey === "txn_type" ? "asc" : "desc";
    }
    setSortBy(colKey);
    setSortDir(nextDir);
    setPage(1);
    updateUrl({ sort_by: colKey, sort_dir: nextDir });
  };

  const handlePresetSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    let newCol = "occurred_at";
    let newDir: "asc" | "desc" = "desc";

    switch (val) {
      case "newest":
        newCol = "occurred_at";
        newDir = "desc";
        break;
      case "oldest":
        newCol = "occurred_at";
        newDir = "asc";
        break;
      case "risk_desc":
        newCol = "risk_score";
        newDir = "desc";
        break;
      case "risk_asc":
        newCol = "risk_score";
        newDir = "asc";
        break;
      case "amount_desc":
        newCol = "amount";
        newDir = "desc";
        break;
      case "amount_asc":
        newCol = "amount";
        newDir = "asc";
        break;
      case "code_asc":
        newCol = "code";
        newDir = "asc";
        break;
    }

    setSortBy(newCol);
    setSortDir(newDir);
    setPage(1);
    updateUrl({ sort_by: newCol, sort_dir: newDir });
  };

  const currentPreset = () => {
    if (sortBy === "occurred_at" && sortDir === "desc") return "newest";
    if (sortBy === "occurred_at" && sortDir === "asc") return "oldest";
    if ((sortBy === "risk_score" || sortBy === "risk") && sortDir === "desc") return "risk_desc";
    if ((sortBy === "risk_score" || sortBy === "risk") && sortDir === "asc") return "risk_asc";
    if (sortBy === "amount" && sortDir === "desc") return "amount_desc";
    if (sortBy === "amount" && sortDir === "asc") return "amount_asc";
    if (sortBy === "code" && sortDir === "asc") return "code_asc";
    return "custom";
  };

  const totalPages = Math.ceil(total / pageSize) || 1;

  if (initialSkeleton) {
    return <TransactionsTableSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[var(--rule)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)]">
              {t("txnStreamTitle")}
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] text-[var(--brass-text)] tabular-nums">
              {formatNumber(total > 0 ? total.toLocaleString() : "21,500,000")} Events
            </span>
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            {t("txnStreamSubtitle")}
          </p>
        </div>

        <Link
          href="/monitoring/transactions/TXN-982173"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs bg-[var(--card-bg)] border border-[var(--vermilion)] hover:bg-[var(--vermilion)] hover:text-[var(--ink)] text-[var(--vermilion-text)] transition-colors"
        >
          <span>◆ {lang === "bn" ? "নিয়ন্ত্রিত এটিও ডেমো (TXN-982173)" : "Controlled ATO Demo (TXN-982173)"}</span>
        </Link>
      </div>

      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--card-bg)] p-3 rounded-lg border border-[var(--rule)]">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[var(--foreground-muted)] font-mono uppercase text-xs tracking-wider mr-1">
            {lang === "bn" ? "ঝুঁকি স্তর:" : "Tier:"}
          </span>
          {[
            { label: t("allTiers"), val: "all" },
            { label: t("criticalTier"), val: "critical" },
            { label: t("highTier"), val: "high" },
            { label: t("moderateTier"), val: "moderate" },
            { label: t("lowTier"), val: "low" },
          ].map((tier) => {
            const isActive = riskLevel === tier.val;
            return (
              <button
                key={tier.val}
                type="button"
                onClick={() => handleRiskChange(tier.val)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-colors border cursor-pointer ${
                  isActive
                    ? "bg-[var(--brass)] text-[var(--ink)] border-[var(--brass)] font-medium"
                    : "bg-[var(--background)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] border-[var(--rule)]"
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Density Toggle */}
          <div className="inline-flex border border-[var(--rule)] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setDensity("compact")}
              className={`px-2.5 py-1.5 font-mono text-xs uppercase cursor-pointer ${
                density === "compact"
                  ? "bg-[var(--brass)] text-[var(--ink)] font-medium"
                  : "bg-[var(--background)] text-[var(--foreground-muted)]"
              }`}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setDensity("comfortable")}
              className={`px-2.5 py-1.5 font-mono text-xs uppercase border-l border-[var(--rule)] cursor-pointer ${
                density === "comfortable"
                  ? "bg-[var(--brass)] text-[var(--ink)] font-medium"
                  : "bg-[var(--background)] text-[var(--foreground-muted)]"
              }`}
            >
              Comfortable
            </button>
          </div>

          <div className="flex items-center gap-2 bg-[var(--background)] border border-[var(--rule)] rounded-lg px-3 h-9 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--foreground-muted)] shrink-0" />
            <select
              value={currentPreset()}
              onChange={handlePresetSortChange}
              className="bg-transparent text-[var(--foreground)] font-mono text-xs focus:outline-hidden cursor-pointer"
            >
              <option value="newest">{lang === "bn" ? "নতুন আগে (Newest)" : "Newest First"}</option>
              <option value="oldest">{lang === "bn" ? "পুরানো আগে (Oldest)" : "Oldest First"}</option>
              <option value="risk_desc">{lang === "bn" ? "সর্বোচ্চ ঝুঁকি" : "Highest Risk Score"}</option>
              <option value="risk_asc">{lang === "bn" ? "সর্বনিম্ন ঝুঁকি" : "Lowest Risk Score"}</option>
              <option value="amount_desc">{lang === "bn" ? "সর্বোচ্চ পরিমাণ (৳)" : "Highest Amount (৳)"}</option>
              <option value="amount_asc">{lang === "bn" ? "সর্বনিম্ন পরিমাণ (৳)" : "Lowest Amount (৳)"}</option>
              <option value="code_asc">{lang === "bn" ? "কোড (A-Z)" : "Txn Code (A-Z)"}</option>
              {currentPreset() === "custom" && (
                <option value="custom">Custom ({sortBy} {sortDir})</option>
              )}
            </select>

            <button
              type="button"
              title={`Sort ${sortDir === "asc" ? "Ascending" : "Descending"}`}
              onClick={() => {
                const nextDir = sortDir === "asc" ? "desc" : "asc";
                setSortDir(nextDir);
                updateUrl({ sort_dir: nextDir });
              }}
              className="p-1 text-[var(--brass-text)] cursor-pointer"
            >
              {sortDir === "desc" ? (
                <ArrowDown className="w-3.5 h-3.5" />
              ) : (
                <ArrowUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-[var(--background)] border border-[var(--rule)] rounded-lg px-2.5 h-9 text-xs">
            <span className="font-mono text-[var(--foreground-muted)] text-xs uppercase">
              Rows:
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="bg-transparent text-[var(--foreground)] font-mono text-xs cursor-pointer"
            >
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--foreground-muted)]" />
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-8 pr-7 h-9 rounded-lg bg-[var(--background)] border border-[var(--rule)] text-xs w-44 sm:w-56 font-mono text-[var(--foreground)]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-2 top-2.5 text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-9 px-3.5 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono font-medium text-xs hover:opacity-90 cursor-pointer"
            >
              {t("searchBtn")}
            </button>
          </form>
        </div>
      </div>

      {/* Active Filter Indicator */}
      {(activeSearch || riskLevel !== "all" || sortBy !== "occurred_at" || sortDir !== "desc") && (
        <div className="flex items-center gap-2 flex-wrap text-xs bg-[var(--card-bg)] p-2.5 rounded-lg border border-[var(--rule)]">
          <span className="font-mono text-xs uppercase text-[var(--foreground-muted)]">
            Active:
          </span>
          {activeSearch && (
            <span className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-lg bg-[var(--background)] border border-[var(--rule)]">
              &quot;{activeSearch}&quot;
              <button type="button" onClick={handleClearSearch} className="cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {riskLevel !== "all" && (
            <span className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-lg bg-[var(--background)] border border-[var(--rule)] uppercase">
              {riskLevel}
              <button type="button" onClick={() => handleRiskChange("all")} className="cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {(sortBy !== "occurred_at" || sortDir !== "desc") && (
            <span className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-lg bg-[var(--background)] border border-[var(--rule)] text-[var(--brass-text)]">
              {sortBy} ({sortDir})
              <button
                type="button"
                onClick={() => {
                  setSortBy("occurred_at");
                  setSortDir("desc");
                  updateUrl({ sort_by: undefined, sort_dir: undefined });
                }}
                className="cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setActiveSearch("");
              setRiskLevel("all");
              setSortBy("occurred_at");
              setSortDir("desc");
              setPage(1);
              router.push("/monitoring/transactions");
            }}
            className="ml-auto font-mono text-xs text-[var(--brass-text)] hover:underline cursor-pointer"
          >
            {t("resetFilters")}
          </button>
        </div>
      )}

      {/* Main Table */}
      <div className="bg-[var(--card-bg)] rounded-lg border border-[var(--rule)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-hover)] text-[var(--foreground-muted)] uppercase font-semibold text-xs tracking-wider border-b border-[var(--card-border)] select-none">
              <tr>
                {/* Txn Code */}
                <th
                  onClick={() => handleHeaderSort("code")}
                  className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>{lang === "bn" ? "লেনদেন কোড" : "Txn Code"}</span>
                    {sortBy === "code" ? (
                      sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--accent-primary)]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-[var(--foreground-muted)]" />
                    )}
                  </div>
                </th>

                {/* Timestamp */}
                <th
                  onClick={() => handleHeaderSort("occurred_at")}
                  className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>{lang === "bn" ? "সময় (ইউটিসি)" : "Timestamp (UTC)"}</span>
                    {sortBy === "occurred_at" || sortBy === "time" ? (
                      sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--accent-primary)]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-[var(--foreground-muted)]" />
                    )}
                  </div>
                </th>

                {/* Customer */}
                <th
                  onClick={() => handleHeaderSort("customer")}
                  className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>{lang === "bn" ? "গ্রাহক" : "Customer"}</span>
                    {sortBy === "customer" ? (
                      sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--accent-primary)]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-[var(--foreground-muted)]" />
                    )}
                  </div>
                </th>

                {/* Type */}
                <th
                  onClick={() => handleHeaderSort("txn_type")}
                  className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>{lang === "bn" ? "ধরন" : "Type"}</span>
                    {sortBy === "txn_type" ? (
                      sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--accent-primary)]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-[var(--foreground-muted)]" />
                    )}
                  </div>
                </th>

                {/* Amount */}
                <th
                  onClick={() => handleHeaderSort("amount")}
                  className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>{lang === "bn" ? "পরিমাণ" : "Amount"}</span>
                    {sortBy === "amount" ? (
                      sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--accent-primary)]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-[var(--foreground-muted)]" />
                    )}
                  </div>
                </th>

                {/* Sender / Recipient */}
                <th className="py-3 px-4">{lang === "bn" ? "প্রেরক / প্রাপক" : "Sender / Recipient"}</th>

                {/* Primary Signal */}
                <th className="py-3 px-4">{lang === "bn" ? "প্রধান সংকেত" : "Primary Signal"}</th>

                {/* Risk Tier */}
                <th
                  onClick={() => handleHeaderSort("risk_score")}
                  className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>{lang === "bn" ? "ঝুঁকি স্তর" : "Risk Tier & Score"}</span>
                    {sortBy === "risk_score" || sortBy === "risk" ? (
                      sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--accent-primary)]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-[var(--foreground-muted)]" />
                    )}
                  </div>
                </th>

                {/* Action */}
                <th className="py-3 px-4 text-right">{lang === "bn" ? "পদক্ষেপ" : "Action"}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--rule)] font-mono-tabular">
              {loading ? (
                Array.from({ length: 10 }).map((_, idx) => (
                  <tr key={idx}>
                    {Array.from({ length: 9 }).map((__, colIdx) => (
                      <td key={colIdx} className={density === "compact" ? "py-2 px-3" : "py-3.5 px-4"}>
                        <div className="h-3.5 w-20 editorial-placeholder rounded-lg" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : transactions.length > 0 ? (
                transactions.map((tx) => {
                  const txCode = tx.code || tx.transaction_code || tx.id;
                  const cellPad = density === "compact" ? "py-1.5 px-3" : "py-3 px-4";
                  return (
                  <tr
                    key={txCode}
                    onClick={() => openQuickInspector(tx)}
                    className="hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
                  >
                    <td className={`${cellPad} font-mono font-medium text-[var(--brass-text)] tabular-nums`}>
                      <Link
                        href={`/monitoring/transactions/${txCode}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline"
                      >
                        {txCode}
                      </Link>
                    </td>
                    <td className={`${cellPad} text-[var(--foreground-muted)] font-mono text-xs tabular-nums`}>
                      {formatDate(tx.occurred_at)}
                    </td>
                    <td className={`${cellPad} font-sans font-medium text-[var(--foreground)]`}>
                      <div>{tx.customer_name || "Customer"}</div>
                      <div className="text-xs text-[var(--foreground-muted)] font-mono">
                        {tx.customer_code}
                      </div>
                    </td>
                    <td className={`${cellPad} text-[var(--foreground-muted)] font-mono uppercase text-xs`}>
                      {(tx.txn_type || tx.payment_type || "")?.replace(/_/g, " ")}
                    </td>
                    <td className={`${cellPad} font-medium text-[var(--foreground)] font-mono tabular-nums`}>
                      {formatBDT(tx.amount || tx.amount_bdt || 0)}
                    </td>
                    <td className={`${cellPad} text-[var(--foreground-muted)] font-mono text-xs`}>
                      {tx.wallet_code || tx.sender_wallet || "-"} → {tx.recipient_wallet_code || tx.recipient_wallet || "-"}
                    </td>
                    <td className={`${cellPad} text-[var(--foreground-muted)] font-mono text-xs`}>
                      <span className="px-1.5 py-0.5 rounded-lg bg-[var(--background)] border border-[var(--rule)]">
                        {tx.primary_signal || "baseline_normal"}
                      </span>
                    </td>
                    <td className={cellPad}>
                      <RiskBadge level={tx.risk_level || "low"} score={tx.risk_score} />
                    </td>
                    <td className={`${cellPad} text-right`}>
                      <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openQuickInspector(tx)}
                          className="px-2 py-1 rounded-lg bg-[var(--background)] border border-[var(--rule)] hover:border-[var(--brass)] text-[var(--foreground)] font-mono text-xs cursor-pointer"
                        >
                          Inspect
                        </button>
                        <Link
                          href={`/investigations?txn=${txCode}`}
                          className="px-2 py-1 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono font-medium text-xs"
                        >
                          Case
                        </Link>
                      </div>
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-[var(--foreground-muted)]">
                    <p className="font-semibold text-xs text-[var(--foreground)]">
                      {lang === "bn" ? "বর্তমান ফিল্টারের সাথে কোনো লেনদেন মেলেনি।" : "No transactions match current filters."}
                    </p>
                    <p className="text-xs text-[var(--foreground-muted)] mt-1">
                      Try resetting filters or sorting order.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="p-3.5 obsidian-card border-t border-[var(--card-border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--foreground-muted)] font-medium">
          <div>
            {lang === "bn" ? "প্রদর্শিত হচ্ছে" : "Showing"}{" "}
            <span className="font-bold text-[var(--foreground)] font-mono">
              {formatNumber(total > 0 ? (page - 1) * pageSize + 1 : 0)}
            </span>{" "}
            {lang === "bn" ? "থেকে" : "to"}{" "}
            <span className="font-bold text-[var(--foreground)] font-mono">
              {formatNumber(Math.min(page * pageSize, total))}
            </span>{" "}
            {lang === "bn" ? "মোট" : "of"}{" "}
            <span className="font-bold text-[var(--foreground)] font-mono">
              {formatNumber(total > 0 ? total.toLocaleString() : "21,500,000")}
            </span>{" "}
            {lang === "bn" ? "লেনদেন" : "transactions"}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
              }}
              className="px-2.5 py-1 rounded-lg obsidian-card border border-[var(--card-border)] text-xs disabled:opacity-30 disabled:pointer-events-none hover:border-[var(--card-border-hover)] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 inline mr-0.5" />
              Prev
            </button>
            <span className="px-2 font-mono text-xs text-[var(--foreground)]">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
              }}
              className="px-2.5 py-1 rounded-lg obsidian-card border border-[var(--card-border)] text-xs disabled:opacity-30 disabled:pointer-events-none hover:border-[var(--card-border-hover)] cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5 inline ml-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Contextual Quick-Inspect Slide-Over Drawer */}
      <SlideOverDrawer
        open={Boolean(drawerTxCode)}
        onClose={() => {
          setDrawerTxCode(null);
          setDrawerDetail(null);
        }}
        title={drawerTxCode || "Transaction Inspector"}
        subtitle={
          drawerDetail
            ? `${drawerDetail.customer_name || "Customer"} (${drawerDetail.customer_code || "-"}) · ${formatDate(drawerDetail.occurred_at)}`
            : "Loading transaction details..."
        }
        badge={
          drawerDetail ? (
            <RiskBadge
              level={drawerDetail.risk_level || "low"}
              score={drawerDetail.overall_risk ?? drawerDetail.risk_score}
            />
          ) : undefined
        }
        headerActions={
          drawerTxCode ? (
            <Link
              href={`/monitoring/transactions/${drawerTxCode}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium hover:opacity-90"
            >
              Full Dossier
            </Link>
          ) : undefined
        }
      >
        {drawerDetail && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--rule)] bg-[var(--card-bg)] divide-x divide-y sm:divide-y-0 divide-[var(--rule)]">
              <div className="p-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)]">Amount</span>
                <p className="text-sm font-mono font-medium text-[var(--foreground)] mt-1 tabular-nums">
                  {formatBDT(drawerDetail.amount || drawerDetail.amount_bdt || 0)}
                </p>
              </div>
              <div className="p-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)]">Channel</span>
                <p className="text-xs font-mono text-[var(--foreground)] mt-1 uppercase">
                  {(drawerDetail.txn_type || drawerDetail.payment_type || "transfer").replace(/_/g, " ")}
                </p>
              </div>
              <div className="p-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)]">Signal</span>
                <p className="text-xs font-mono text-[var(--brass-text)] mt-1 truncate">
                  {drawerDetail.primary_signal || "baseline_normal"}
                </p>
              </div>
              <div className="p-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)]">Status</span>
                <p className="text-xs font-mono text-[var(--foreground)] mt-1 uppercase">
                  {drawerDetail.decision_action || drawerDetail.status || "MONITORED"}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase text-xs text-[var(--foreground-muted)]">Wallet Route</span>
                <span className="font-mono text-[var(--foreground)]">
                  {drawerDetail.wallet_code || drawerDetail.sender_wallet || "-"} → {drawerDetail.recipient_wallet_code || drawerDetail.recipient_wallet || "-"}
                </span>
              </div>
              <RiskScoreBar score={drawerDetail.overall_risk ?? drawerDetail.risk_score ?? 0} size="md" />
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--rule)] bg-[var(--background)] divide-x divide-[var(--rule)] text-xs font-mono">
                <div className="p-2">
                  <span className="text-[var(--foreground-muted)] block text-xs">Txn Risk</span>
                  <span className="font-medium text-[var(--foreground)] tabular-nums">
                    {(drawerDetail.transaction_risk ?? drawerDetail.overall_risk ?? drawerDetail.risk_score ?? 0).toFixed(1)}
                  </span>
                </div>
                <div className="p-2">
                  <span className="text-[var(--foreground-muted)] block text-xs">Behavior</span>
                  <span className="font-medium text-[var(--foreground)] tabular-nums">
                    {(drawerDetail.behavior_risk ?? 0).toFixed(1)}
                  </span>
                </div>
                <div className="p-2">
                  <span className="text-[var(--foreground-muted)] block text-xs">WalletGuard</span>
                  <span className="font-medium text-[var(--foreground)] tabular-nums">
                    {(drawerDetail.ato_risk ?? 0).toFixed(1)}
                  </span>
                </div>
                <div className="p-2">
                  <span className="text-[var(--foreground-muted)] block text-xs">Graph</span>
                  <span className="font-medium text-[var(--foreground)] tabular-nums">
                    {(drawerDetail.network_risk ?? 0).toFixed(1)}
                  </span>
                </div>
              </div>
            </div>

            {drawerLoading && (
              <div className="font-mono text-xs text-[var(--foreground-muted)]">Loading forensic evidence...</div>
            )}

            {Array.isArray(drawerDetail.evidence) && drawerDetail.evidence.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)]">
                  Triggered Evidence Signals ({drawerDetail.evidence.length})
                </h3>
                {drawerDetail.evidence.slice(0, 4).map((ev: any, idx: number) => (
                  <EvidenceCard key={ev.code || idx} evidence={ev} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--rule)]">
              <Link
                href={`/investigations?txn=${encodeURIComponent(drawerTxCode || "")}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium hover:opacity-90"
              >
                Open in 3-Pane Case View
              </Link>
              <Link
                href={`/intelligence/network?target=${encodeURIComponent(drawerDetail.wallet_code || drawerDetail.sender_wallet || "WAL-5512")}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] font-mono text-xs text-[var(--foreground)] hover:border-[var(--brass)]"
              >
                Explore Graph Forensics
              </Link>
            </div>
          </>
        )}
      </SlideOverDrawer>
    </div>
  );
}

export default function TransactionsMonitoringPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Surveillance Stream...</div>}>
      <TransactionsMonitoringContent />
    </Suspense>
  );
}
