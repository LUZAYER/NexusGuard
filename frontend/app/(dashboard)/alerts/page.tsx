"use client";

import React, { useState } from "react";
import { CheckCircle, Clock, ShieldAlert } from "lucide-react";
import { mockAlerts } from "@/lib/mock-data";
import { RiskBadge } from "@/components/ui/RiskBadge";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const [filterSeverity, setFilterSeverity] = useState("All");

  const resolveAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const filtered = alerts.filter(
    (a) => filterSeverity === "All" || a.severity.toLowerCase() === filterSeverity.toLowerCase()
  );

  const sevCounts = ["critical", "high", "medium", "low"].map((s) => ({
    s,
    n: alerts.filter((a) => a.severity.toLowerCase() === s).length,
  }));
  const totalCount = Math.max(1, alerts.length);

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="border-b border-[var(--rule)] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--vermilion-text)]">
            CIRCUIT BREAKERS · {alerts.length} ACTIVE
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Guardrail Alerts
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["All", "Critical", "High", "Medium", "Low"].map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded-lg font-mono text-xs uppercase border cursor-pointer ${
                filterSeverity === sev
                  ? "bg-[var(--brass)] text-[var(--ink)] border-[var(--brass)] font-medium"
                  : "bg-[var(--card-bg)] text-[var(--foreground-muted)] border-[var(--rule)] hover:border-[var(--brass)]"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Severity Bar */}
      <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-3.5 space-y-2 rounded-lg">
        <div className="flex justify-between font-mono text-xs uppercase text-[var(--foreground-muted)]">
          <span>SEVERITY DISTRIBUTION</span>
          <span>{filtered.length} SHOWN</span>
        </div>
        <div className="h-2 w-full bg-[var(--background)] border border-[var(--rule)] flex overflow-hidden">
          {sevCounts.map(({ s, n }) =>
            n > 0 ? (
              <div
                key={s}
                className={
                  s === "critical"
                    ? "bg-[var(--vermilion)]"
                    : s === "high"
                      ? "bg-[var(--brass)]"
                      : s === "medium"
                        ? "bg-[var(--verdigris)]"
                        : "bg-[var(--foreground-muted)] opacity-40"
                }
                style={{ width: `${(n / totalCount) * 100}%` }}
              />
            ) : null
          )}
        </div>
      </div>

      <div className="border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)]">
        {filtered.map((alert) => (
          <div key={alert.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-[var(--vermilion-text)] shrink-0 mt-1" />
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <RiskBadge level={alert.severity} />
                  <span className="text-[var(--foreground-muted)] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {alert.time}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-[var(--foreground)]">{alert.title}</h3>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => resolveAlert(alert.id)}
                className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--background)] font-mono text-xs uppercase text-[var(--foreground-muted)] hover:border-[var(--brass)] cursor-pointer"
              >
                Acknowledge
              </button>
              <button
                type="button"
                onClick={() => resolveAlert(alert.id)}
                className="px-3 py-1.5 rounded-lg bg-[var(--verdigris)] font-mono text-xs uppercase font-medium text-[var(--ink)] cursor-pointer"
              >
                Resolve
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="p-10 text-center font-mono text-xs text-[var(--verdigris-text)] flex flex-col items-center gap-2">
            <CheckCircle className="w-6 h-6" />
            <span>QUEUE CLEAR</span>
          </div>
        )}
      </div>
    </div>
  );
}
