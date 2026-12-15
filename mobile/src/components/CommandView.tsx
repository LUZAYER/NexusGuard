import { ArrowUpRight, RefreshCw } from "lucide-react";
import type { DashboardSummary, SystemStats } from "../types";
import { RiskBadge, SectionHeader, SkeletonRows, formatBDT } from "./ui";

interface CommandViewProps {
  summary: DashboardSummary | null;
  stats: SystemStats | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onInspectTransaction: (txnCode: string) => void;
  onOpenCases: () => void;
}

export function CommandView({
  summary,
  stats,
  loading,
  error,
  onRefresh,
  onInspectTransaction,
  onOpenCases,
}: CommandViewProps) {
  const dist = summary?.risk_distribution || { low: 0, moderate: 0, high: 0, critical: 0 };
  const totalScored = Math.max(1, dist.low + dist.moderate + dist.high + dist.critical);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[var(--brass)]">
            01 // REAL-TIME TELEMETRY
          </div>
          <h1 className="font-serif-display text-2xl tracking-tight text-[var(--fg)]">
            Operations Ledger
          </h1>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono-data text-[10px] uppercase tracking-[0.1em] text-[var(--fg)] flex items-center gap-1.5 active:border-[var(--brass)] rounded-[2px]"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          Sync
        </button>
      </div>

      {error ? (
        <div className="border border-[var(--vermilion)] bg-[var(--surface)] p-3 font-mono-data text-xs text-[var(--vermilion)]">
          [API ERROR] {error}
        </div>
      ) : null}

      {loading && !summary ? (
        <SkeletonRows count={4} />
      ) : (
        <>
          <div className="grid grid-cols-2 border-t border-l border-[var(--border)] bg-[var(--surface)]">
            {[
              {
                label: "Transactions",
                val: stats ? stats.total_transactions.toLocaleString("en-IN") : summary?.kpis[0]?.value || "—",
                sub: "21.5M+ ingested",
              },
              {
                label: "Wallets Guarded",
                val: stats ? stats.total_wallets.toLocaleString("en-IN") : "3,100,000",
                sub: `${(stats?.total_customers || 2050000).toLocaleString("en-IN")} customers`,
              },
              {
                label: "Active Alerts",
                val: stats ? stats.total_alerts.toLocaleString("en-IN") : summary?.kpis[2]?.value || "—",
                sub: `${(summary?.walletguard_metrics?.ato_alerts_24h || 0).toLocaleString("en-IN")} WalletGuard`,
              },
              {
                label: "Cases Queue",
                val: stats ? stats.total_cases.toLocaleString("en-IN") : summary?.kpis[3]?.value || "—",
                sub: `${(summary?.investigation_queue_summary?.critical_cases || 0).toLocaleString("en-IN")} critical open`,
              },
            ].map((cell) => (
              <div key={cell.label} className="p-3.5 border-r border-b border-[var(--border)]">
                <div className="font-mono-data text-[10px] uppercase tracking-[0.12em] text-[var(--fg-muted)]">
                  {cell.label}
                </div>
                <div className="font-serif-display text-2xl tracking-tight text-[var(--fg)] mt-1 tabular-nums">
                  {cell.val}
                </div>
                <div className="font-mono-data text-[10px] text-[var(--brass)] mt-1">{cell.sub}</div>
              </div>
            ))}
          </div>

          <section>
            <SectionHeader
              index="02"
              title="Risk Score Stratification"
              right={`${totalScored.toLocaleString("en-IN")} scored`}
            />
            <div className="border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-3 rounded-[2px]">
              <div className="flex h-2.5 w-full overflow-hidden border border-[var(--border)] bg-[var(--bg)]">
                <div
                  className="bg-[var(--vermilion)]"
                  style={{ width: `${Math.max(2, (dist.critical / totalScored) * 100)}%` }}
                />
                <div
                  className="bg-[var(--brass)]"
                  style={{ width: `${Math.max(2, (dist.high / totalScored) * 100)}%` }}
                />
                <div
                  className="bg-[var(--verdigris)]"
                  style={{ width: `${Math.max(2, (dist.moderate / totalScored) * 100)}%` }}
                />
                <div
                  className="bg-[var(--fg-muted)] opacity-35"
                  style={{ width: `${Math.max(5, (dist.low / totalScored) * 100)}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 font-mono-data text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--vermilion)]">[!] Critical</span>
                  <span className="tabular-nums">{dist.critical.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--brass)]">[^] High</span>
                  <span className="tabular-nums">{dist.high.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--verdigris)]">[~] Moderate</span>
                  <span className="tabular-nums">{dist.moderate.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--fg-muted)]">[-] Low</span>
                  <span className="tabular-nums">{dist.low.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <SectionHeader
              index="03"
              title="Priority Anomaly Feed"
              right={
                <button
                  type="button"
                  onClick={onOpenCases}
                  className="text-[var(--brass)] underline underline-offset-4"
                >
                  Open Queue
                </button>
              }
            />
            <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
              {(summary?.recent_events || []).map((ev) => (
                <button
                  key={ev.transaction_code}
                  type="button"
                  onClick={() => onInspectTransaction(ev.transaction_code)}
                  className="w-full text-left p-3.5 flex items-center justify-between gap-3 active:bg-[var(--surface-alt)]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-data text-xs font-semibold text-[var(--fg)]">
                        {ev.transaction_code}
                      </span>
                      <RiskBadge level={ev.risk_level} score={ev.risk_score} />
                    </div>
                    <div className="text-xs text-[var(--fg-muted)] truncate">
                      {ev.customer_name} ({ev.customer_code}) · {ev.primary_signal.replace(/_/g, " ")}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <div className="font-mono-data text-xs text-[var(--fg)]">{formatBDT(ev.amount)}</div>
                    <div className="flex items-center justify-end gap-1 font-mono-data text-[10px] text-[var(--brass)]">
                      <span>{ev.time}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
