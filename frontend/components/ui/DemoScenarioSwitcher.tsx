"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Play, Terminal } from "lucide-react";
import { getDemoScenarios, triggerDemoScenario } from "@/lib/api";
import { RiskBadge } from "./RiskBadge";

export const DemoScenarioSwitcher: React.FC<{
  onSelectScenario?: (result: any) => void;
  className?: string;
}> = ({ onSelectScenario, className }) => {
  const router = useRouter();
  const [scenarios, setScenarios] = useState<any[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string>("scenario-f");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  useEffect(() => {
    getDemoScenarios()
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setScenarios(data);
          if (!data.some((s) => s.id === activeScenarioId)) {
            setActiveScenarioId(data[data.length - 1].id);
          }
        }
      })
      .catch((err) => console.error("Failed to load demo scenarios", err));
  }, []);

  const handleTrigger = async (scId: string) => {
    setActiveScenarioId(scId);
    setLoading(true);
    try {
      const res = await triggerDemoScenario(scId);
      setResult(res);
      if (onSelectScenario) onSelectScenario(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInspect = (txCode: string) => {
    router.push(`/monitoring/transactions/${txCode}`);
  };

  const activeMeta =
    scenarios.find((s) => s.id === activeScenarioId) ||
    scenarios[scenarios.length - 1];

  return (
    <div
      className={`border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg overflow-hidden ${className || ""}`}
    >
      <div className="bg-[var(--background)] px-5 py-3 border-b border-[var(--rule)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-[var(--brass-text)]" />
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground)]">
            Controlled Evaluation Scenarios (A–F)
          </span>
        </div>
        <span className="font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
          Synthetic ground truth
        </span>
      </div>

      <div className="p-3 border-b border-[var(--rule)] bg-[var(--background)] flex flex-wrap gap-2 items-center">
        {scenarios.map((sc) => {
          const isActive = sc.id === activeScenarioId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleTrigger(sc.id)}
              className={`shrink-0 px-3 py-1.5 rounded-lg font-mono text-xs transition-colors flex items-center gap-2 border cursor-pointer ${
                isActive
                  ? "bg-[var(--brass)] text-[var(--ink)] border-[var(--brass)] font-medium"
                  : "bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] border-[var(--rule)] hover:border-[var(--brass)]"
              }`}
            >
              <span>{sc.label || sc.title}</span>
              <span
                className={`text-xs px-1.5 py-0.2 rounded-lg border ${
                  isActive
                    ? "border-[var(--ink)]/30 text-[var(--ink)]"
                    : "border-[var(--rule)] text-[var(--foreground-muted)]"
                }`}
              >
                {sc.category}
              </span>
            </button>
          );
        })}
      </div>

      {activeMeta && (
        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h4 className="text-sm font-semibold text-[var(--foreground)]">
                  {activeMeta.title}
                </h4>
                <span className="font-mono text-xs px-2 py-0.5 rounded-lg bg-[var(--background)] border border-[var(--rule)] text-[var(--brass-text)]">
                  {activeMeta.transaction_code}
                </span>
              </div>
              <p className="text-xs text-[var(--foreground-muted)] leading-relaxed max-w-2xl">
                {activeMeta.description}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => handleTrigger(activeMeta.id)}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-medium bg-[var(--brass)] text-[var(--ink)] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{loading ? "Scoring..." : "Trigger Live Score"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleInspect(activeMeta.transaction_code)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-mono text-xs border border-[var(--rule)] bg-[var(--background)] hover:border-[var(--brass)] text-[var(--foreground)] transition-colors cursor-pointer"
              >
                <span>Open Case</span>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--foreground-muted)]" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 border border-[var(--rule)] bg-[var(--background)] divide-x divide-y md:divide-y-0 divide-[var(--rule)] text-xs">
            <div className="p-2.5">
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block mb-0.5">
                Customer
              </span>
              <span className="font-medium text-[var(--foreground)] truncate block">
                {activeMeta.customer_name || "N/A"} ({activeMeta.customer_code || "CUST-1024"})
              </span>
            </div>
            <div className="p-2.5">
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block mb-0.5">
                Device
              </span>
              <span className="font-mono text-[var(--foreground)] block">
                {activeMeta.device_code || "DEV-8821"}
              </span>
            </div>
            <div className="p-2.5">
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block mb-0.5">
                Expected Band
              </span>
              <span className="font-mono text-[var(--foreground)] block">
                {activeMeta.expected_risk_band || "CRITICAL (>80.0)"}
              </span>
            </div>
            <div className="p-2.5">
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block mb-0.5">
                Signals
              </span>
              <span className="font-mono text-[var(--foreground-muted)] truncate block">
                {Array.isArray(activeMeta.expected_signals)
                  ? activeMeta.expected_signals.join(", ")
                  : "Multi-Engine"}
              </span>
            </div>
          </div>

          {result && (
            <div className="p-3.5 rounded-lg bg-[var(--background)] border border-[var(--verdigris)] text-[var(--foreground)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-medium flex items-center gap-2">
                  <span className="font-mono text-[var(--verdigris-text)]">✓ SCORED</span>
                  <span className="font-mono">{result.transaction_code}</span>
                  <RiskBadge
                    level={result.risk_level || "critical"}
                    score={result.risk_score || 94.3}
                  />
                </div>
                <div className="text-[var(--foreground-muted)] text-xs font-mono mt-1 tabular-nums">
                  Txn {result.engine_scores?.transaction_risk || 94.3} · Beh{" "}
                  {result.engine_scores?.behavior_risk || 91.2} · ATO{" "}
                  {result.engine_scores?.ato_risk || 98.4} · Net{" "}
                  {result.engine_scores?.network_risk || 95.0}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--brass-text)]">
                  {result.action_recommended || "AUTO_FREEZE"}
                </span>
                <button
                  type="button"
                  onClick={() => handleInspect(result.transaction_code)}
                  className="px-3 py-1 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium cursor-pointer"
                >
                  Inspect
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
