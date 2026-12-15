"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface StatFigureProps {
  index?: string;
  label: string;
  value: string | number;
  unit?: string;
  note?: string;
  syntheticBenchmark?: boolean;
  evalHref?: string;
  tone?: "default" | "brass" | "verdigris" | "vermilion";
  className?: string;
}

export function StatFigure({
  index,
  label,
  value,
  unit,
  note,
  syntheticBenchmark = false,
  evalHref = "/evals",
  tone = "default",
  className,
}: StatFigureProps) {
  const toneClass =
    tone === "vermilion"
      ? "text-[var(--vermilion-text)]"
      : tone === "verdigris"
        ? "text-[var(--verdigris-text)]"
        : tone === "brass"
          ? "text-[var(--brass-text)]"
          : "text-[var(--foreground)]";

  return (
    <div
      className={cn(
        "border-t border-[var(--rule)] pt-4 flex flex-col justify-between gap-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
          {index ? `${index} · ` : ""}
          {label}
        </span>
        {syntheticBenchmark && (
          <Link
            href={evalHref}
            className="font-mono text-xs text-[var(--brass-text)] underline underline-offset-2 hover:opacity-80"
          >
            Synthetic benchmark
          </Link>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.05] tabular-nums",
            toneClass
          )}
        >
          {typeof value === "number" ? value.toLocaleString() : value}
        </span>
        {unit && (
          <span className="font-mono text-xs text-[var(--foreground-muted)]">
            {unit}
          </span>
        )}
      </div>

      {note && (
        <p className="text-xs text-[var(--foreground-muted)] leading-snug">
          {note}
        </p>
      )}
    </div>
  );
}
