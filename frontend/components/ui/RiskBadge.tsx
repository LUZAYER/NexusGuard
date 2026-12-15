import React from "react";
import { cn, getRiskBadgeClasses } from "@/lib/utils";

interface RiskBadgeProps {
  level?: string;
  score?: number;
  className?: string;
  showDot?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  score,
  className,
  showDot = true,
}) => {
  const resolvedLevel =
    level ||
    (score !== undefined
      ? score >= 80
        ? "critical"
        : score >= 50
          ? "high"
          : score >= 20
            ? "moderate"
            : "low"
      : "low");
  const styles = getRiskBadgeClasses(resolvedLevel);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-xs font-medium uppercase tracking-wide border whitespace-nowrap",
        styles.bg,
        styles.text,
        styles.border,
        className
      )}
    >
      {showDot && (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
      <span>{resolvedLevel}</span>
      {typeof score === "number" && !isNaN(score) && (
        <span className="font-mono tabular-nums">{score.toFixed(1)}</span>
      )}
    </span>
  );
};
