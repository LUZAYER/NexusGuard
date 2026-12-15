"use client";

import React from "react";
import { Activity } from "lucide-react";
import { mockSystemHealth } from "@/lib/mock-data";
import { AgentOpsNav } from "@/components/layout/AgentOpsNav";

const RED_METRICS = [
  { service: "fraud-scorer (LightGBM)", rate: 1420, errorPct: 0.02, latencyMs: 11.2 },
  { service: "graph-intelligence (NetworkX)", rate: 420, errorPct: 0.0, latencyMs: 18.4 },
  { service: "agent-investigator (Ollama)", rate: 85, errorPct: 1.24, latencyMs: 412.0 },
  { service: "guard-sanitizer (Prompt)", rate: 1420, errorPct: 0.0, latencyMs: 1.4 },
  { service: "ledger-sign (SHA-256)", rate: 1420, errorPct: 0.0, latencyMs: 0.8 },
];

export default function ObservabilityPage() {
  return (
    <div className="space-y-6 w-full pb-10">
      <AgentOpsNav />

      <div className="border-b border-[var(--rule)] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            OTEL TELEMETRY · RED MATRIX
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Service Observability
          </h1>
        </div>
        <span className="font-mono text-xs text-[var(--verdigris-text)] border border-[var(--rule)] bg-[var(--card-bg)] px-2.5 py-1">
          ✓ ALL PIPELINES HEALTHY
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {mockSystemHealth.map((item) => (
          <div key={item.name} className="p-4 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-[var(--foreground)]">{item.name}</div>
              <div className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5">p95 {item.latency}</div>
            </div>
            <span className="font-mono text-xs text-[var(--verdigris-text)] border border-[var(--verdigris)] px-2 py-0.5 rounded-lg">
              ✓ OK
            </span>
          </div>
        ))}
      </div>

      <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground)]">
          <Activity className="w-4 h-4 text-[var(--brass-text)]" />
          <span>Rate · Errors · Duration</span>
        </div>

        <div className="space-y-3">
          {RED_METRICS.map((r) => (
            <div key={r.service} className="border border-[var(--rule)] bg-[var(--background)] p-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center font-mono text-xs">
              <div className="md:col-span-4 text-[var(--foreground)] font-medium">{r.service}</div>
              <div className="md:col-span-3">
                <div className="flex justify-between text-xs text-[var(--foreground-muted)] mb-1">
                  <span>RATE</span>
                  <span className="text-[var(--verdigris-text)]">{r.rate.toLocaleString()} / s</span>
                </div>
                <div className="h-1.5 bg-[var(--card-bg)] border border-[var(--rule)]">
                  <div className="h-full bg-[var(--verdigris)]" style={{ width: `${Math.min(100, (r.rate / 1500) * 100)}%` }} />
                </div>
              </div>
              <div className="md:col-span-3">
                <div className="flex justify-between text-xs text-[var(--foreground-muted)] mb-1">
                  <span>DURATION P95</span>
                  <span className="text-[var(--brass-text)]">{r.latencyMs} ms</span>
                </div>
                <div className="h-1.5 bg-[var(--card-bg)] border border-[var(--rule)]">
                  <div className="h-full bg-[var(--brass)]" style={{ width: `${Math.min(100, (r.latencyMs / 450) * 100)}%` }} />
                </div>
              </div>
              <div className="md:col-span-2 text-right tabular-nums text-[var(--foreground-muted)]">
                ERR {r.errorPct.toFixed(2)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
