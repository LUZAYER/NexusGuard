"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileSearch } from "lucide-react";
import { MetricCard } from "@/components/ui/MetricCard";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { DemoScenarioSwitcher } from "@/components/ui/DemoScenarioSwitcher";
import { EditorialTable, EditorialColumn } from "@/components/ui/EditorialTable";
import { TokenUsageChart } from "@/components/charts/TokenUsageChart";
import { CostTrendLine } from "@/components/charts/CostTrendLine";
import { formatBDT } from "@/lib/utils";
import { useSkeletonDelay, DashboardSkeleton } from "@/components/ui/DataSkeletonLoader";
import { mockTokenUsage, mockCostTrend } from "@/lib/mock-data";
import {
  getCases,
  getDashboardSummary,
  getSystemHealth,
  getTransactions,
  getWalletGuardOverview,
} from "@/lib/api";

interface TriageItem {
  code: string;
  risk: number;
  riskLevel: string;
  amount: number;
  medianDelta: string;
  reason: string;
  sla: string;
  owner: string;
  disposition?: "approved" | "escalated";
}

function SectionHeader({
  index,
  title,
  subtitle,
  action,
}: {
  index?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--rule)] pb-2.5">
      <div>
        <h2 className="text-sm font-medium text-[var(--foreground)]">
          {index ? <span className="font-mono text-xs text-[var(--foreground-muted)] mr-2">{index}</span> : null}
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-[var(--foreground-muted)] mt-0.5">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [triageRows, setTriageRows] = useState<TriageItem[]>([]);
  const [criticalTotal, setCriticalTotal] = useState<number>(0);
  const [activeCases, setActiveCases] = useState<any[]>([]);
  const [casesTotal, setCasesTotal] = useState<number>(0);
  const [summary, setSummary] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [atoOverview, setAtoOverview] = useState<any>(null);
  const [density, setDensity] = useState<"compact" | "comfortable">("compact");
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(0);
  const [triageStatusMsg, setTriageStatusMsg] = useState<string | null>(null);
  const skeletonLoading = useSkeletonDelay(220);

  useEffect(() => {
    Promise.allSettled([
      getTransactions({ limit: 10, sort_by: "occurred_at", sort_dir: "desc" }),
      getTransactions({ risk_level: "critical", limit: 8 }),
      getWalletGuardOverview(),
      getDashboardSummary(),
      getCases({ page_size: 5 }),
      getSystemHealth(),
    ]).then(([txRes, critRes, atoRes, sumRes, casesRes, healthRes]) => {
      const critItems = critRes.status === "fulfilled" ? critRes.value?.items || [] : [];
      const txItems = txRes.status === "fulfilled" ? txRes.value?.items || [] : [];
      const merged = critItems.length > 0 ? critItems : txItems;

      const normalized: TriageItem[] = merged.slice(0, 10).map((tx: any, idx: number) => {
        const code = tx.code || tx.transaction_code || tx.id || `TXN-${982173 - idx}`;
        const risk = Number(tx.risk_score ?? tx.overall_risk ?? (idx === 0 ? 94.3 : 68.0));
        const amt = Number(tx.amount ?? tx.amount_bdt ?? 18700);
        const baseline = Number(tx.baseline_median ?? 1240);
        const deltaPct = baseline > 0 ? Math.round(((amt - baseline) / baseline) * 100) : 0;
        return {
          code,
          risk,
          riskLevel: tx.risk_level || (risk >= 80 ? "critical" : risk >= 50 ? "high" : "low"),
          amount: amt,
          medianDelta: `${deltaPct >= 0 ? "+" : ""}${deltaPct}%`,
          reason: tx.primary_signal || (idx === 0 ? "Amount +1408% · New Device" : "Velocity Burst"),
          sla: idx === 0 ? "01h 42m" : idx < 3 ? "04h 15m" : "11h 50m",
          owner: idx === 0 ? "R. Islam" : idx % 2 === 1 ? "S. Jannat" : "R. Mahmud",
        };
      });

      setTriageRows(normalized);

      if (critRes.status === "fulfilled") {
        setCriticalTotal(critRes.value?.total || critItems.length || 0);
      }
      if (atoRes.status === "fulfilled") setAtoOverview(atoRes.value);
      if (sumRes.status === "fulfilled") setSummary(sumRes.value);
      if (casesRes.status === "fulfilled") {
        const list = Array.isArray(casesRes.value)
          ? casesRes.value
          : casesRes.value?.items || [];
        setActiveCases(list);
        setCasesTotal(casesRes.value?.total ?? list.length);
      }
      if (healthRes.status === "fulfilled") setHealth(healthRes.value);
    });
  }, []);

  const handleRowDisposition = useCallback(
    (action: "approved" | "escalated") => {
      const target = triageRows[selectedRowIdx];
      if (!target) return;
      setTriageRows((prev) =>
        prev.map((r, idx) =>
          idx === selectedRowIdx ? { ...r, disposition: action } : r
        )
      );
      setTriageStatusMsg(
        action === "approved"
          ? `${target.code} marked Cleared (optimistic local state).`
          : `${target.code} escalated to formal investigation.`
      );
      if (action === "escalated") {
        router.push(`/investigations?txn=${encodeURIComponent(target.code)}`);
      }
    },
    [selectedRowIdx, triageRows, router]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === "j") {
        e.preventDefault();
        setSelectedRowIdx((i) => Math.min(triageRows.length - 1, i + 1));
      } else if (k === "k") {
        e.preventDefault();
        setSelectedRowIdx((i) => Math.max(0, i - 1));
      } else if (k === "a") {
        e.preventDefault();
        handleRowDisposition("approved");
      } else if (k === "e") {
        e.preventDefault();
        handleRowDisposition("escalated");
      } else if (e.key === "Enter" && triageRows[selectedRowIdx]) {
        router.push(`/investigations?txn=${encodeURIComponent(triageRows[selectedRowIdx].code)}`);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triageRows, selectedRowIdx, handleRowDisposition, router]);

  if (skeletonLoading) {
    return <DashboardSkeleton />;
  }

  const kpiTx = summary?.kpis?.find((k: any) =>
    k.title?.includes("Transactions Monitored")
  )?.value;
  const kpiHighRisk = summary?.kpis?.find((k: any) =>
    k.title?.includes("High-Risk")
  )?.value;
  const kpiWg = summary?.kpis?.find((k: any) =>
    k.title?.includes("WalletGuard")
  )?.value;
  const kpiCases = summary?.kpis?.find((k: any) =>
    k.title?.includes("Open Investigations")
  )?.value;

  const totalTxnCount = kpiTx ?? (21501868).toLocaleString();
  const totalCustomersCount = (
    atoOverview?.protected_wallets_count ?? 3100000
  ).toLocaleString();
  const rawOpenCases = Number(String(kpiCases ?? casesTotal ?? 0).replace(/,/g, ""));
  const openCasesCount = isNaN(rawOpenCases)
    ? String(kpiCases ?? casesTotal)
    : rawOpenCases.toLocaleString();
  const dist = summary?.risk_distribution || { low: 0, moderate: 0, high: 0, critical: 0 };
  const totalScoredDist = Math.max(1, Number(dist.low || 0) + Number(dist.moderate || 0) + Number(dist.high || 0) + Number(dist.critical || 0));
  const criticalCount =
    summary?.risk_distribution?.critical ?? (criticalTotal || kpiHighRisk || 0);
  const atoCount = atoOverview?.ato_alerts_count ?? kpiWg ?? 49241;

  const triageColumns: EditorialColumn<TriageItem>[] = [
    {
      key: "code",
      header: "Transaction",
      mono: true,
      render: (r) => (
        <Link
          href={`/monitoring/transactions/${r.code}`}
          onClick={(e) => e.stopPropagation()}
          className="font-mono text-xs text-[var(--brass-text)] hover:underline"
        >
          {r.code}
        </Link>
      ),
    },
    {
      key: "risk",
      header: "Risk",
      render: (r) => <RiskBadge level={r.riskLevel} score={r.risk} />,
    },
    {
      key: "amount",
      header: "Amount (BDT)",
      align: "right",
      mono: true,
      render: (r) => formatBDT(r.amount),
    },
    {
      key: "medianDelta",
      header: "Median Delta",
      align: "right",
      mono: true,
      render: (r) => (
        <span
          className={
            r.risk >= 80
              ? "text-[var(--vermilion-text)] font-medium"
              : "text-[var(--foreground)]"
          }
        >
          {r.medianDelta}
        </span>
      ),
    },
    {
      key: "reason",
      header: "Top Reason",
      render: (r) => (
        <span className="text-xs text-[var(--foreground)]">{r.reason}</span>
      ),
    },
    {
      key: "sla",
      header: "SLA Timer",
      align: "right",
      mono: true,
      render: (r) => (
        <span className="text-[var(--brass-text)]">{r.sla}</span>
      ),
    },
    {
      key: "owner",
      header: "Owner",
      align: "right",
      mono: true,
      render: (r) => (
        <span className="text-[var(--foreground-muted)]">
          {r.disposition
            ? r.disposition === "approved"
              ? "✓ CLEARED"
              : "◆ ESCALATED"
            : r.owner}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-7 pb-10">
      {/* Command Header */}
      <div className="border-b border-[var(--rule)] pb-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--foreground-muted)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--foreground)] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--verdigris)]" />
              4 engines online
            </span>
            <span>·</span>
            <Link href="/evals" className="underline underline-offset-4 decoration-[var(--rule)] hover:text-[var(--foreground)]">
              Synthetic benchmark dataset
            </Link>
          </div>

          <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--foreground)]">
            Triage and oversight
          </h1>

          <div className="flex flex-wrap gap-2 font-mono text-xs text-[var(--foreground-muted)]">
            <span className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-full px-3 py-0.5 text-[var(--foreground)] tabular-nums">
              {totalTxnCount.toLocaleString()} TXNs
            </span>
            <span className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-full px-3 py-0.5 text-[var(--foreground)] tabular-nums">
              {totalCustomersCount.toLocaleString()} Wallets
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/investigations?txn=TXN-982173"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--foreground)] text-[var(--background)] font-medium text-xs rounded-full hover:opacity-88 transition-opacity"
          >
            <FileSearch className="h-3.5 w-3.5" />
            <span>Open Case TXN-982173</span>
          </Link>
          <Link
            href="/admin/audit"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] text-xs font-medium rounded-full hover:border-[var(--card-border-hover)] transition-colors"
          >
            Verify Audit Ledger
          </Link>
        </div>
      </div>

      {/* 1. Executive KPI Strip & Risk Stratification */}
      <section aria-label="Operational Telemetry" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <MetricCard
            title="Transactions"
            value={totalTxnCount.toLocaleString()}
            subtitle="PostgreSQL ledger"
          />
          <MetricCard
            title="Customer wallets"
            value={totalCustomersCount.toLocaleString()}
            subtitle="20.5L+ synthetic corpus"
          />
          <MetricCard
            title="Critical alerts"
            value={criticalCount}
            subtitle="Risk score >= 80"
          />
          <MetricCard
            title="ATO intercepts"
            value={atoCount}
            subtitle="WalletGuard telemetry"
          />
          <MetricCard
            title="Open cases"
            value={openCasesCount}
            subtitle="Pending 4-eyes review"
          />
          <MetricCard
            title="API status"
            value={health?.status === "HEALTHY" || health?.status === "ok" || !health ? "Healthy" : String(health.status)}
            subtitle="14.8 ms p95 latency"
          />
        </div>

        {/* Visual Risk Stratification Strip */}
        <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--foreground)] font-medium">
              Scored ledger stratification · <span className="font-mono text-[var(--foreground-muted)] tabular-nums">{totalScoredDist.toLocaleString()} records</span>
            </span>
            <div className="flex flex-wrap items-center gap-4 tabular-nums font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 text-[var(--vermilion-text)]">
                <span className="w-2 h-2 rounded-full bg-[var(--vermilion)]" />
                Critical {Number(dist.critical || 0).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-500">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                High {Number(dist.high || 0).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--foreground-muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--foreground-muted)]" />
                Moderate {Number(dist.moderate || 0).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--foreground-muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--verdigris)]" />
                Low {Number(dist.low || 0).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="h-2 w-full bg-[var(--background)] rounded-full flex overflow-hidden">
            <div className="bg-[var(--vermilion)] h-full" style={{ width: `${Math.max(1.5, (Number(dist.critical || 0) / totalScoredDist) * 100)}%` }} />
            <div className="bg-amber-500 h-full" style={{ width: `${Math.max(1.5, (Number(dist.high || 0) / totalScoredDist) * 100)}%` }} />
            <div className="bg-[var(--foreground-muted)]/60 h-full" style={{ width: `${Math.max(1.5, (Number(dist.moderate || 0) / totalScoredDist) * 100)}%` }} />
            <div className="bg-[var(--verdigris)]/40 h-full flex-1" />
          </div>
        </div>
      </section>

      {/* 2. PRIORITY TRIAGE QUEUE */}
      <section aria-label="Priority Alert Triage Queue" className="space-y-3">
        <SectionHeader
          index="01"
          title="Priority triage queue"
          subtitle="High-priority alerts awaiting disposition or escalation"
          action={
            triageStatusMsg ? (
              <span className="font-mono text-xs text-[var(--verdigris-text)]">
                ✓ {triageStatusMsg}
              </span>
            ) : (
              <Link
                href="/monitoring/transactions"
                className="text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)]"
              >
                Full transaction ledger →
              </Link>
            )
          }
        />

        <EditorialTable
          caption={`ACTIVE QUEUE · ${triageRows.length} ITEMS SHOWN`}
          columns={triageColumns}
          rows={triageRows}
          rowKey={(r) => r.code}
          density={density}
          onDensityChange={setDensity}
          selectedIndex={selectedRowIdx}
          onRowClick={(r, idx) => {
            setSelectedRowIdx(idx);
            router.push(`/investigations?txn=${encodeURIComponent(r.code)}`);
          }}
          headerActions={
            <div className="hidden md:flex items-center gap-2 mr-2">
              <button
                type="button"
                onClick={() => handleRowDisposition("approved")}
                className="px-2.5 py-1 border border-[var(--rule)] bg-[var(--card-bg)] text-xs font-medium text-emerald-500 hover:border-emerald-500/40 rounded-lg cursor-pointer transition-colors"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => handleRowDisposition("escalated")}
                className="px-2.5 py-1 border border-rose-500/40 bg-rose-500/10 text-xs font-medium text-rose-500 hover:bg-rose-500/20 rounded-lg cursor-pointer transition-colors"
              >
                Escalate
              </button>
            </div>
          }
          footnote="Click any row to open the three-pane case view. Synthetic figures linked to /evals."
        />
      </section>

      {/* 3. Controlled Synthetic Scenario Runner */}
      <DemoScenarioSwitcher />

      {/* 4. Case Custody + Agent Telemetry */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-5">
          <SectionHeader
            index="02"
            title="Active Case Custody"
            subtitle="Open Maker-Checker dossiers"
            action={
              <Link
                href="/investigations/cases"
                className="font-mono text-xs text-[var(--brass-text)] underline"
              >
                All cases →
              </Link>
            }
          />
          <div className="divide-y divide-[var(--rule)]">
            {activeCases.length === 0 ? (
              <p className="py-8 text-center font-mono text-xs text-[var(--foreground-muted)]">
                No active cases loaded.
              </p>
            ) : (
              activeCases.slice(0, 5).map((c) => {
                const code = c.code || c.case_code || `CASE-${c.id}`;
                return (
                  <Link
                    key={code}
                    href={`/investigations/cases/${code}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-[var(--surface-hover)] px-2 -mx-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[var(--brass-text)]">
                          {code}
                        </span>
                        <RiskBadge level={c.priority || "high"} />
                      </div>
                      <p className="text-xs text-[var(--foreground)] truncate mt-1">
                        {c.title || "Suspicious transfer investigation"}
                      </p>
                    </div>
                    <span className="font-mono text-xs uppercase text-[var(--foreground-muted)] shrink-0">
                      {c.status || "OPEN"}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-7 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-5 space-y-6">
          <SectionHeader
            index="03"
            title="AgentOps Inference Telemetry (24h)"
            subtitle="Advisory dossier token volume and hourly spend"
            action={
              <Link href="/sessions" className="font-mono text-xs text-[var(--brass-text)] underline">
                Execution traces →
              </Link>
            }
          />
          <TokenUsageChart data={mockTokenUsage} height={190} />
          <CostTrendLine data={mockCostTrend} height={150} />
        </div>
      </div>
    </div>
  );
}
