"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { clsx } from "clsx";

interface CostDataPoint {
  time: string;
  cost: number;
  budget?: number;
}

interface CostTrendLineProps {
  data: CostDataPoint[];
  className?: string;
  height?: number;
  showBudgetLine?: boolean;
  budgetValue?: number;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3 py-2 font-mono text-xs">
      <p className="mb-1 text-xs uppercase tracking-wider text-[var(--foreground-muted)]">
        {label}
      </p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="text-[var(--foreground-muted)]">{p.name}:</span>
          <span className="font-medium text-[var(--foreground)] tabular-nums">
            ${p.value.toFixed(4)}
          </span>
        </div>
      ))}
    </div>
  );
};

export function CostTrendLine({
  data,
  className,
  height = 200,
  showBudgetLine = false,
  budgetValue,
}: CostTrendLineProps) {
  return (
    <div className={clsx("w-full", className)}>
      <div className="mb-2 flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
        <span>Inference Cost Series (USD)</span>
        <span className="text-[var(--brass-text)]">— Spend</span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <XAxis
            dataKey="time"
            tick={{ fill: "var(--bone-dim)", fontSize: 10 }}
            axisLine={{ stroke: "var(--rule)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--bone-dim)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `$${v.toFixed(2)}`}
          />
          <Tooltip content={<CustomTooltip />} />
          {showBudgetLine && budgetValue && (
            <ReferenceLine
              y={budgetValue}
              stroke="var(--vermilion)"
              strokeDasharray="3 3"
              label={{
                value: "Ceiling",
                fill: "var(--vermilion)",
                fontSize: 10,
                position: "right",
              }}
            />
          )}
          <Line
            type="linear"
            dataKey="cost"
            name="Cost"
            stroke="var(--brass)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3, fill: "var(--brass)", strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
