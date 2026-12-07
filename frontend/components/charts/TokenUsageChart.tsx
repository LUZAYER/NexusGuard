'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { clsx } from 'clsx';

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
    <div className="rounded-lg border border-slate-700 bg-slate-900 p-3 shadow-xl">
      <p className="mb-2 text-xs font-medium text-slate-400">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: p.color }}
          />
          <span className="text-slate-400">{p.name}:</span>
          <span className="font-semibold text-white">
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
    <div className={clsx('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="promptGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#789DBB" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#789DBB" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="completionGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#9DA8B5" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#9DA8B5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) =>
              v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
            }
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#94a3b8', paddingTop: 8 }}
          />
          <Area
            type="monotone"
            dataKey="promptTokens"
            name="Prompt"
            stroke="#789DBB"
            strokeWidth={2}
            fill="url(#promptGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#789DBB' }}
          />
          <Area
            type="monotone"
            dataKey="completionTokens"
            name="Completion"
            stroke="#9DA8B5"
            strokeWidth={2}
            fill="url(#completionGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#9DA8B5' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
