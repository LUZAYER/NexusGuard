'use client';

import React from 'react';
import { clsx } from 'clsx';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export type TrendDirection = 'up' | 'down' | 'neutral';

export interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  status?: 'danger' | 'warning' | 'success' | 'info' | string;
  trend?: {
    direction: TrendDirection;
    value: string;
    label?: string;
  };
  icon?: React.ReactNode;
  accentColor?: 'indigo' | 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'orange';
  className?: string;
  isLoading?: boolean;
  /** If true, "up" trend = good (green), "down" = bad. Default true. */
  upIsGood?: boolean;
}

const accentMap = {
  indigo: {
    icon: 'text-[#45BFE8] bg-[#45BFE8]/10 border border-[#45BFE8]/20',
    bar: 'bg-[#45BFE8]',
  },
  cyan: {
    icon: 'text-[#45BFE8] bg-[#45BFE8]/10 border border-[#45BFE8]/20',
    bar: 'bg-[#45BFE8]',
  },
  violet: {
    icon: 'text-violet-400 bg-violet-500/10 border border-violet-500/20',
    bar: 'bg-violet-400',
  },
  emerald: {
    icon: 'text-[#38D9A9] bg-[#38D9A9]/10 border border-[#38D9A9]/20',
    bar: 'bg-[#38D9A9]',
  },
  amber: {
    icon: 'text-[#E3B341] bg-[#E3B341]/10 border border-[#E3B341]/20',
    bar: 'bg-[#E3B341]',
  },
  orange: {
    icon: 'text-[#E3B341] bg-[#E3B341]/10 border border-[#E3B341]/20',
    bar: 'bg-[#E3B341]',
  },
  rose: {
    icon: 'text-[#E5534B] bg-[#E5534B]/10 border border-[#E5534B]/20',
    bar: 'bg-[#E5534B]',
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
  accentColor = 'indigo',
  className,
  isLoading = false,
  upIsGood = true,
}: MetricCardProps) {
  // Resolve effective accent color from status or accentColor
  const effectiveAccent: keyof typeof accentMap = React.useMemo(() => {
    if (status === 'danger') return 'rose';
    if (status === 'warning') return 'amber';
    if (status === 'success') return 'emerald';
    if (status === 'info') return 'cyan';
    return (accentColor as keyof typeof accentMap) || 'indigo';
  }, [status, accentColor]);

  const accent = accentMap[effectiveAccent] || accentMap.indigo;

  const trendColor = React.useMemo(() => {
    if (!trend) return '';
    if (trend.direction === 'neutral') return 'text-[var(--foreground-muted)]';
    const isPositive =
      (trend.direction === 'up' && upIsGood) ||
      (trend.direction === 'down' && !upIsGood);
    return isPositive ? 'text-emerald-400' : 'text-rose-400';
  }, [trend, upIsGood]);

  const TrendIcon =
    trend?.direction === 'up'
      ? TrendingUp
      : trend?.direction === 'down'
        ? TrendingDown
        : Minus;

  return (
    <div
      className={clsx(
        'surface-card group relative overflow-hidden rounded-[12px] p-4 md:p-5',
        className
      )}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
          {title}
        </span>
        {icon && (
          <span
            className={clsx(
              'flex h-7 w-7 items-center justify-center rounded-[10px] shrink-0 transition-colors',
              accent.icon
            )}
          >
            {icon}
          </span>
        )}
      </div>

      {/* Value */}
      <div className="mt-2.5">
        {isLoading ? (
          <div className="h-7 w-24 animate-pulse rounded-md bg-white/10" />
        ) : (
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-[var(--foreground)] font-mono-code tabular-nums">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </span>
            {unit && (
              <span className="text-[11px] font-semibold text-[var(--foreground-muted)] uppercase font-mono">
                {unit}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <p className="mt-1 text-xs text-[var(--foreground-muted)] truncate">{subtitle}</p>
      )}

      {/* Trend */}
      {trend && (
        <div className={clsx('mt-2.5 flex items-center gap-1.5 text-xs font-medium', trendColor)}>
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--surface-hover)] border border-[var(--card-border)]">
            <TrendIcon className="h-3 w-3" />
            <span className="font-semibold text-[11px] tabular-nums">{trend.value}</span>
          </div>
          {trend.label && (
            <span className="text-[11px] text-[var(--foreground-muted)]">{trend.label}</span>
          )}
        </div>
      )}

      {/* Subtle hairline bottom indicator */}
      <div
        className={clsx(
          'absolute bottom-0 inset-x-0 h-[1.5px] opacity-35 group-hover:opacity-85 transition-opacity',
          accent.bar
        )}
      />
    </div>
  );
}
