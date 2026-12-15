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
        return "bg-[var(--vermilion)]";
      case "high":
        return "bg-[var(--brass)]";
      case "moderate":
        return "bg-[var(--bone-dim)]";
      case "low":
      default:
        return "bg-[var(--verdigris)]";
    }
  };

  const heights = {
    sm: "h-1",
    md: "h-1.5",
    lg: "h-2",
  };

  return (
    <div className={cn("w-full flex flex-col gap-1", className)}>
      {showLabels && (
        <div className="flex justify-between items-center text-xs">
          <span className="font-mono text-[var(--foreground-muted)] uppercase tracking-[0.06em] text-xs">
            Composite Risk
          </span>
          <span className="font-mono font-medium text-[var(--foreground)] tabular-nums">
            {clamped.toFixed(1)}{" "}
            <span className="text-[var(--foreground-muted)] font-normal">
              / 100
            </span>
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full bg-[var(--background)] border border-[var(--rule)] rounded-lg overflow-hidden flex",
          heights[size]
        )}
      >
        <div
          className={cn(
            "transition-colors duration-200",
            getBarColor(level)
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
