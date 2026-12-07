import React from "react";
import { cn, getRiskLevel } from "@/lib/utils";

interface RiskScoreBarProps {
  score: number;
  showLabels?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const RiskScoreBar: React.FC<RiskScoreBarProps> = ({
  score,
  showLabels = true,
  className,
  size = "md",
}) => {
  const safeScore = typeof score === "number" && !isNaN(score) ? score : 0;
  const level = getRiskLevel(safeScore);
  const clamped = Math.min(Math.max(safeScore, 0), 100);

  const getBarColor = (lvl: string) => {
    switch (lvl) {
      case "critical":
        return "bg-[#E5534B]";
      case "high":
        return "bg-[#E3B341]";
      case "moderate":
        return "bg-[#45BFE8]";
      case "low":
      default:
        return "bg-[#38D9A9]";
    }
  };

  const heights = {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3",
  };

  return (
    <div className={cn("w-full flex flex-col gap-1", className)}>
      {showLabels && (
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-[var(--foreground-muted)] uppercase tracking-wider text-[11px]">
            Risk Score
          </span>
          <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
            {clamped.toFixed(1)} <span className="text-[var(--foreground-muted)] font-normal">/ 100</span>
          </span>
        </div>
      )}
      <div className={cn("w-full bg-[var(--background-secondary)] border border-[var(--card-border)] rounded-full overflow-hidden flex", heights[size])}>
        <div
          className={cn("transition-all duration-500 rounded-full", getBarColor(level))}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
