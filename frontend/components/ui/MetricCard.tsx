"use client";

import React from "react";
import { clsx } from "clsx";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export type TrendDirection = "up" | "down" | "neutral";

export interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  status?: "danger" | "warning" | "success" | "info" | string;
  trend?: {
    direction: TrendDirection;
    value: string;
    label?: string;
  };
  icon?: React.ReactNode;
  accentColor?:
    | "indigo"
    | "cyan"
    | "violet"
    | "emerald"
    | "amber"
    | "rose"
    | "orange";
  className?: string;
  isLoading?: boolean;
  upIsGood?: boolean;
}

const accentMap = {
  indigo: {
    text: "text-[var(--brass-text)]",
    bar: "bg-[var(--brass)]",
  },
  cyan: {
    text: "text-[var(--verdigris-text)]",
    bar: "bg-[var(--verdigris)]",
  },
  violet: {
    text: "text-[var(--brass-text)]",
    bar: "bg-[var(--brass)]",
  },
  emerald: {
    text: "text-[var(--verdigris-text)]",
    bar: "bg-[var(--verdigris)]",
  },
  amber: {
    text: "text-[var(--brass-text)]",
    bar: "bg-[var(--brass)]",
  },
  orange: {
    text: "text-[var(--brass-text)]",
    bar: "bg-[var(--brass)]",
  },
  rose: {
    text: "text-[var(--vermilion-text)]",
    bar: "bg-[var(--vermilion)]",
  },
};

export function MetricCard({
  title,
  value,
  unit,
  subtitle,
  status,
  trend,
  icon,
  accentColor = "indigo",
  className,
  isLoading = false,
  upIsGood = true,
}: MetricCardProps) {
  const effectiveAccent: keyof typeof accentMap = React.useMemo(() => {
    if (status === "danger") return "rose";
    if (status === "warning") return "amber";
    if (status === "success") return "emerald";
    if (status === "info") return "cyan";
    return accentColor || "indigo";
  }, [status, accentColor]);

  const accent = accentMap[effectiveAccent] || accentMap.indigo;

  const trendColor = React.useMemo(() => {
    if (!trend) return "";
    if (trend.direction === "neutral") return "text-[var(--foreground-muted)]";
    const isPositive =
      (trend.direction === "up" && upIsGood) ||
      (trend.direction === "down" && !upIsGood);
    return isPositive
      ? "text-[var(--verdigris-text)]"
      : "text-[var(--vermilion-text)]";
  }, [trend, upIsGood]);

  const TrendIcon =
    trend?.direction === "up"
      ? TrendingUp
      : trend?.direction === "down"
        ? TrendingDown
        : Minus;

  return (
    <div
      className={clsx(
        "relative border border-[var(--rule)] bg-[var(--card-bg)] rounded-xl p-5 flex flex-col justify-between transition-colors hover:border-[var(--card-border-hover)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[var(--foreground-muted)]">
          {title}
        </span>
      </div>

      <div className="mt-3">
        {isLoading ? (
          <div className="h-8 w-28 editorial-placeholder rounded-lg" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[30px] font-medium tracking-tight leading-none text-[var(--foreground)] tabular-nums">
              {typeof value === "number" ? value.toLocaleString() : value}
            </span>
            {unit && (
              <span className="font-mono text-xs text-[var(--foreground-muted)]">
                {unit}
              </span>
            )}
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-[var(--foreground-muted)] truncate">
          {subtitle}
        </p>
      )}

      {trend && (
        <div
          className={clsx(
            "mt-3 pt-2.5 border-t border-[var(--rule)] flex items-center gap-1.5 text-xs",
            trendColor
          )}
        >
          <TrendIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span className="font-medium tabular-nums">{trend.value}</span>
          {trend.label && (
            <span className="text-[var(--foreground-muted)] truncate">
              {trend.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
