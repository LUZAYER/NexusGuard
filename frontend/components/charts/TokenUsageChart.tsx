"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { clsx } from "clsx";

interface DataPoint {
  time: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

interface TokenUsageChartProps {
  data: DataPoint[];
  className?: string;
  height?: number;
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
        <div key={p.name} className="flex items-center justify-between gap-4">
          <span className="text-[var(--foreground-muted)]">{p.name}</span>
          <span className="font-medium text-[var(--foreground)] tabular-nums">
            {p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export function TokenUsageChart({
  data,
  className,
  height = 220,
}: TokenUsageChartProps) {
  return (
    <div className={clsx("w-full", className)}>
      <div className="mb-2 flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
        <span>Token Volume</span>
        <div className="flex items-center gap-4">
          <span className="text-[var(--verdigris-text)]">— Prompt</span>
          <span className="text-[var(--brass-text)]">— Completion</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
            tickFormatter={(v: number) =>
              v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
            }
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="linear"
            dataKey="promptTokens"
            name="Prompt"
            stroke="var(--verdigris)"
            strokeWidth={1.75}
            fill="var(--verdigris)"
            fillOpacity={0.14}
            dot={false}
            activeDot={{ r: 3, fill: "var(--verdigris)" }}
          />
          <Area
            type="linear"
            dataKey="completionTokens"
            name="Completion"
            stroke="var(--brass)"
            strokeWidth={1.75}
            fill="var(--brass)"
            fillOpacity={0.12}
            dot={false}
            activeDot={{ r: 3, fill: "var(--brass)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
