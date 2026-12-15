"use client";

import React from "react";
import { clsx } from "clsx";

export type BadgeVariant =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "neutral"
  | "indigo"
  | "cyan"
  | "violet"
  | "orange"
  | "pink";

export type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success:
    "bg-[var(--card-bg)] text-[var(--verdigris-text)] border border-[var(--verdigris)]",
  error:
    "bg-[var(--card-bg)] text-[var(--vermilion-text)] border border-[var(--vermilion)]",
  warning:
    "bg-[var(--card-bg)] text-[var(--brass-text)] border border-[var(--brass)]",
  info: "bg-[var(--card-bg)] text-[var(--foreground)] border border-[var(--rule)]",
  neutral:
    "bg-[var(--card-bg)] text-[var(--foreground-muted)] border border-[var(--rule)]",
  indigo:
    "bg-[var(--card-bg)] text-[var(--brass-text)] border border-[var(--rule)]",
  cyan: "bg-[var(--card-bg)] text-[var(--verdigris-text)] border border-[var(--rule)]",
  violet:
    "bg-[var(--card-bg)] text-[var(--foreground)] border border-[var(--rule)]",
  orange:
    "bg-[var(--card-bg)] text-[var(--brass-text)] border border-[var(--brass)]",
  pink: "bg-[var(--card-bg)] text-[var(--vermilion-text)] border border-[var(--rule)]",
};

const glyphMap: Record<BadgeVariant, string> = {
  success: "✓",
  error: "◆",
  warning: "▲",
  info: "●",
  neutral: "○",
  indigo: "●",
  cyan: "✓",
  violet: "●",
  orange: "▲",
  pink: "◆",
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: "px-1.5 py-0.5 text-xs",
  md: "px-2 py-0.5 text-xs",
  lg: "px-2.5 py-1 text-xs",
};

export function Badge({
  children,
  variant = "neutral",
  size = "md",
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-lg font-mono uppercase tracking-[0.05em]",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {dot && <span aria-hidden="true">{glyphMap[variant]}</span>}
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { variant: BadgeVariant; label: string }> = {
    active: { variant: "success", label: "Active" },
    running: { variant: "success", label: "Running" },
    completed: { variant: "success", label: "Completed" },
    failed: { variant: "error", label: "Failed" },
    error: { variant: "error", label: "Error" },
    pending: { variant: "warning", label: "Pending" },
    idle: { variant: "neutral", label: "Idle" },
    paused: { variant: "warning", label: "Paused" },
    deprecated: { variant: "orange", label: "Deprecated" },
  };
  const cfg = map[status.toLowerCase()] ?? {
    variant: "neutral" as BadgeVariant,
    label: status,
  };
  return (
    <Badge variant={cfg.variant} dot>
      {cfg.label}
    </Badge>
  );
}

export function FrameworkBadge({ framework }: { framework: string }) {
  return <Badge variant="neutral">{framework}</Badge>;
}

export function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, BadgeVariant> = {
    critical: "error",
    high: "warning",
    medium: "info",
    low: "success",
    info: "neutral",
  };
  const variant = map[severity.toLowerCase()] ?? "neutral";
  return (
    <Badge variant={variant} dot>
      {severity}
    </Badge>
  );
}
