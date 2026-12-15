import React from "react";

export interface ComparisonRow {
  label: string;
  historical_baseline: string;
  current_value: string;
  deviation: string;
  is_anomalous: boolean;
}

interface BehaviorComparisonProps {
  comparisons: ComparisonRow[];
  customerName?: string;
  className?: string;
}

export const BehaviorComparison: React.FC<BehaviorComparisonProps> = ({
  comparisons,
  customerName,
  className,
}) => {
  return (
    <div
      className={`bg-[var(--card-bg)] rounded-lg border border-[var(--rule)] overflow-hidden ${className || ""}`}
    >
      <div className="bg-[var(--background)] px-4 py-3 border-b border-[var(--rule)] flex justify-between items-center">
        <div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Behavioral Profile Comparison
          </h3>
          <p className="text-xs text-[var(--foreground-muted)]">
            Current event against 30-day rolling baseline{" "}
            {customerName ? `for ${customerName}` : ""}
          </p>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 border border-[var(--rule)] text-[var(--foreground-muted)] rounded-lg">
          Point-in-Time v1.0
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--background)] text-[var(--foreground-muted)] uppercase font-mono text-xs tracking-[0.06em] border-b border-[var(--rule)]">
            <tr>
              <th className="py-2.5 px-4">Dimension</th>
              <th className="py-2.5 px-4 text-right">Baseline (30d)</th>
              <th className="py-2.5 px-4 text-right">Flagged Event</th>
              <th className="py-2.5 px-4 text-right">Deviation</th>
              <th className="py-2.5 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--rule)]">
            {comparisons.map((row, idx) => (
              <tr key={idx} className="hover:bg-[var(--surface-hover)]">
                <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">
                  {row.label}
                </td>
                <td className="py-2.5 px-4 text-right text-[var(--foreground-muted)] font-mono tabular-nums">
                  {row.historical_baseline}
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-medium text-[var(--foreground)] tabular-nums">
                  {row.current_value}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                  <span
                    className={
                      row.is_anomalous
                        ? "text-[var(--vermilion-text)] font-medium"
                        : "text-[var(--foreground-muted)]"
                    }
                  >
                    {row.deviation}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right">
                  {row.is_anomalous ? (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--vermilion-text)] border border-[var(--vermilion)] px-2 py-0.5 rounded-lg">
                      ◆ ANOMALY
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--verdigris-text)] border border-[var(--verdigris)] px-2 py-0.5 rounded-lg">
                      ✓ NORMAL
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
