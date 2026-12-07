import React from "react";
import { RiskScoreBar } from "./RiskScoreBar";
import { RiskBadge } from "./RiskBadge";
import { getRiskLevel } from "@/lib/utils";

interface RiskBreakdownProps {
  overallScore: number;
  overallLevel: string;
  transactionRisk: number;
  behaviorRisk: number;
  atoRisk: number;
  networkRisk?: number | null;
  className?: string;
}

export const RiskBreakdown: React.FC<RiskBreakdownProps> = ({
  overallScore,
  overallLevel,
  transactionRisk,
  behaviorRisk,
  atoRisk,
  networkRisk = 0,
  className,
}) => {
  const engines = [
    {
      name: "Transaction Risk",
      algorithm: "LightGBM + TreeSHAP",
      weight: "30%",
      score: transactionRisk,
      description: "Amount deviation, velocity spikes & immediate signals",
    },
    {
      name: "Behavioral Anomaly",
      algorithm: "IsolationForest",
      weight: "25%",
      score: behaviorRisk,
      description: "Deviation from customer 30-day baseline profile",
    },
    {
      name: "WalletGuard ATO",
      algorithm: "ATO LightGBM + 10 Rules",
      weight: "30%",
      score: atoRisk,
      description: "PIN failures, unfamiliar device, SIM swap & rapid drain",
    },
    {
      name: "Network & Graph",
      algorithm: "NetworkX Topology",
      weight: "15%",
      score: networkRisk ?? 0,
      description: "Shared device graph, PageRank & mule ring clustering",
    },
  ];

  const corroboratingCount = engines.filter((e) => e.score >= 70).length;

  return (
    <div className={`surface-card rounded-[12px] p-5 ${className || ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)] pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--foreground-muted)]">
            Ensemble Decision
          </span>
          <div className="flex items-center gap-3 mt-1">
            <span className="font-mono text-3xl font-bold text-[var(--foreground)] tabular-nums">
              {(overallScore ?? 0).toFixed(1)}
            </span>
            <RiskBadge level={overallLevel} />
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--foreground-muted)]">
            Corroboration
          </span>
          <div className="mt-1 flex items-center justify-end gap-1.5">
            <span
              className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-[8px] border tabular-nums ${
                corroboratingCount >= 2
                  ? "bg-[#C65357]/12 text-[#DF7A7D] border-[#C65357]/30"
                  : "bg-[var(--background-secondary)] text-[var(--foreground-muted)] border-[var(--card-border)]"
              }`}
            >
              {corroboratingCount} of 4 Engines High
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {engines.map((eng) => (
          <div
            key={eng.name}
            className="p-3.5 rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[var(--foreground)]">{eng.name}</span>
                <span className="text-[var(--foreground-muted)] font-mono text-[11px] tabular-nums">wt: {eng.weight}</span>
              </div>
              <div className="text-[11px] text-[var(--accent-secondary)] font-mono mt-0.5">{eng.algorithm}</div>
            </div>

            <div className="mt-3">
              <RiskScoreBar score={eng.score} size="sm" showLabels={true} />
            </div>

            <p className="mt-2 text-[11px] text-[var(--foreground-muted)] truncate">
              {eng.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
