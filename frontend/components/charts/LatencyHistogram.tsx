"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface LatencyHistogramProps {
  data?: { range: string; count: number }[];
}

export default function LatencyHistogram({ data }: LatencyHistogramProps) {
  const chartData =
    data && data.length > 0
      ? data
      : [
          { range: "<200ms", count: 120 },
          { range: "200-500ms", count: 480 },
          { range: "500-1000ms", count: 910 },
          { range: "1-2s", count: 640 },
          { range: "2-5s", count: 210 },
          { range: ">5s", count: 45 },
        ];

  return (
    <div className="w-full h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="range"
            stroke="var(--rule)"
            tick={{ fill: "var(--bone-dim)", fontSize: 10 }}
            tickLine={false}
          />
          <YAxis
            stroke="var(--rule)"
            tick={{ fill: "var(--bone-dim)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--background)",
              borderColor: "var(--rule)",
              borderRadius: "2px",
              color: "var(--foreground)",
              fontSize: "11px",
            }}
          />
          <Bar dataKey="count" fill="var(--verdigris)" radius={[0, 0, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
