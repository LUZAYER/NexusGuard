"use client";

import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface EvalScoreRadarProps {
  data: {
    metric: string;
    score: number;
    benchmark?: number;
  }[];
}

export default function EvalScoreRadar({ data }: EvalScoreRadarProps) {
  const chartData =
    data && data.length > 0
      ? data
      : [
          { metric: "Groundedness", score: 94, benchmark: 80 },
          { metric: "Factuality", score: 91, benchmark: 85 },
          { metric: "Precision", score: 88, benchmark: 75 },
          { metric: "Safety", score: 99, benchmark: 95 },
          { metric: "Context Recall", score: 87, benchmark: 70 },
          { metric: "Faithfulness", score: 92, benchmark: 82 },
        ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
          <PolarGrid stroke="var(--rule)" />
          <PolarAngleAxis
            dataKey="metric"
            tick={{ fill: "var(--bone-dim)", fontSize: 10 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            stroke="var(--rule)"
            tick={{ fill: "var(--bone-dim)", fontSize: 9 }}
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
          <Radar
            name="Current Agent"
            dataKey="score"
            stroke="var(--brass)"
            fill="var(--brass)"
            fillOpacity={0.28}
          />
          {chartData[0]?.benchmark !== undefined && (
            <Radar
              name="Synthetic Baseline"
              dataKey="benchmark"
              stroke="var(--verdigris)"
              fill="var(--verdigris)"
              fillOpacity={0.14}
            />
          )}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
