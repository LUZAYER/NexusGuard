"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { mockEvals } from "@/lib/mock-data";
import { EditorialTable, EditorialColumn } from "@/components/ui/EditorialTable";
import { StatFigure } from "@/components/ui/StatFigure";

const SYNTHETIC_HOLDOUTS = [
  {
    engine: "Transaction Risk Ensemble",
    artifact: "txn_model_v1.3.0.joblib",
    split: "25% Temporal Holdout (21.5M corpus)",
    rocAuc: "0.99812",
    prAuc: "0.98083",
    f1: "0.94827",
    fpr: "0.00041",
    latency: "14.8 ms (p95)",
  },
  {
    engine: "WalletGuard ATO Detector",
    artifact: "walletguard_v1.1.0.joblib",
    split: "ATO + Device Sharing Holdout",
    rocAuc: "0.99997",
    prAuc: "0.99776",
    f1: "0.95091",
    fpr: "0.00015",
    latency: "4.2 ms (p95)",
  },
  {
    engine: "Behavior Anomaly (Isolation Forest)",
    artifact: "anomaly_model_v1.2.0.joblib",
    split: "Clean-Baseline Temporal Holdout",
    rocAuc: "0.85806",
    prAuc: "0.65446",
    f1: "0.583",
    fpr: "0.03000",
    latency: "3.1 ms (p95)",
  },
];

export default function EvalsPage() {
  const [search, setSearch] = useState("");
  const [modelFilter, setModelFilter] = useState("All");
  const [datasetFilter, setDatasetFilter] = useState("All");
  const [density, setDensity] = useState<"compact" | "comfortable">("compact");
  const [showNewEval, setShowNewEval] = useState(false);

  const models = ["All", ...Array.from(new Set(mockEvals.map((e) => e.model)))];
  const datasets = [
    "All",
    ...Array.from(new Set(mockEvals.map((e) => e.dataset))),
  ];

  const filtered = mockEvals.filter((e) => {
    if (modelFilter !== "All" && e.model !== modelFilter) return false;
    if (datasetFilter !== "All" && e.dataset !== datasetFilter) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase()))
      return false;
    return true;
  });

  const avgScore =
    filtered.reduce((a, e) => a + e.score, 0) / (filtered.length || 1);
  const avgPassRate =
    filtered.reduce((a, e) => a + e.passRate, 0) / (filtered.length || 1);

  const columns: EditorialColumn<any>[] = [
    {
      key: "name",
      header: "Evaluation Run",
      render: (evalRun) => (
        <Link
          href={`/evals/${evalRun.id}`}
          className="font-medium text-[var(--brass-text)] hover:underline"
        >
          {evalRun.name}
        </Link>
      ),
    },
    {
      key: "dataset",
      header: "Dataset",
      render: (evalRun) => (
        <span className="text-xs text-[var(--foreground-muted)]">
          {evalRun.dataset}
        </span>
      ),
    },
    {
      key: "model",
      header: "Model",
      mono: true,
      render: (evalRun) => (
        <span className="px-2 py-0.5 border border-[var(--rule)] bg-[var(--background)] text-xs rounded-lg">
          {evalRun.model}
        </span>
      ),
    },
    {
      key: "score",
      header: "Score",
      align: "right",
      mono: true,
      render: (evalRun) => `${(evalRun.score * 100).toFixed(1)}%`,
    },
    {
      key: "passRate",
      header: "Pass Rate",
      align: "right",
      mono: true,
      render: (evalRun) => `${(evalRun.passRate * 100).toFixed(1)}%`,
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      mono: true,
      render: (evalRun) => (
        <span
          className={`text-xs uppercase ${
            evalRun.status === "failed"
              ? "text-[var(--vermilion-text)]"
              : evalRun.status === "completed"
                ? "text-[var(--verdigris-text)]"
                : "text-[var(--brass-text)]"
          }`}
        >
          {evalRun.status === "failed" ? "◆ FAILED" : evalRun.status === "completed" ? "✓ PASS" : `● ${evalRun.status}`}
        </span>
      ),
    },
  ];

  return (
    <div className="w-full space-y-8 pb-12">
      <div className="border-b border-[var(--rule)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            SYNTHETIC BENCHMARK &amp; MODEL EVALUATION MANIFEST
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Evaluation Runs &amp; Holdout Verification
          </h1>
          <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1 max-w-[66ch]">
            All headline detection figures on NexusGuard come from temporal holdout splits over synthetic Bangladesh MFS corpora (2.05M accounts, 21.5M events), never live bank customer data.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewEval(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-wider rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New Eval Run
        </button>
      </div>

      {/* Headline Synthetic Figures */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatFigure
          index="01"
          label="Transaction Risk ROC-AUC"
          value="0.9981"
          note="txn_model_v1.3.0 temporal holdout (FP 21 / 51,186)"
          syntheticBenchmark
          tone="verdigris"
        />
        <StatFigure
          index="02"
          label="WalletGuard ATO ROC-AUC"
          value="0.9999"
          note="walletguard_v1.1.0 device & SIM holdout (FPR 0.00015)"
          syntheticBenchmark
          tone="brass"
        />
        <StatFigure
          index="03"
          label="P95 Scoring Latency"
          value="14.8 ms"
          note="End-to-end feature vector + LightGBM + SHAP"
          syntheticBenchmark
        />
        <StatFigure
          index="04"
          label="Agent Eval Pass Rate"
          value={`${(avgPassRate * 100).toFixed(1)}%`}
          note={`Mean score ${(avgScore * 100).toFixed(1)}% across ${filtered.length} runs`}
        />
      </div>

      {/* Synthetic Holdout Summary Table */}
      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
          01 · Core ML Synthetic Holdout Benchmarks
        </h2>
        <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--rule)] bg-[var(--background)] font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
                <th className="py-2.5 px-4">Engine</th>
                <th className="py-2.5 px-4">Artifact</th>
                <th className="py-2.5 px-4">Evaluation Split</th>
                <th className="py-2.5 px-4 text-right">ROC-AUC</th>
                <th className="py-2.5 px-4 text-right">PR-AUC</th>
                <th className="py-2.5 px-4 text-right">FPR</th>
                <th className="py-2.5 px-4 text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {SYNTHETIC_HOLDOUTS.map((row) => (
                <tr key={row.artifact} className="hover:bg-[var(--surface-hover)]">
                  <td className="py-3 px-4 font-medium">{row.engine}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[var(--brass-text)]">
                    {row.artifact}
                  </td>
                  <td className="py-3 px-4 text-[var(--foreground-muted)]">{row.split}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{row.rocAuc}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{row.prAuc}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{row.fpr}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--verdigris-text)]">
                    {row.latency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Filters + Agent Eval Runs */}
      <section className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[var(--foreground-muted)]" />
            <input
              className="w-full bg-[var(--card-bg)] border border-[var(--rule)] rounded-lg pl-8 pr-3 py-2 text-xs font-mono"
              placeholder="Search evaluation runs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="bg-[var(--card-bg)] border border-[var(--rule)] rounded-lg px-3 py-2 text-xs font-mono"
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
          >
            {models.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select
            className="bg-[var(--card-bg)] border border-[var(--rule)] rounded-lg px-3 py-2 text-xs font-mono"
            value={datasetFilter}
            onChange={(e) => setDatasetFilter(e.target.value)}
          >
            {datasets.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>

        <EditorialTable
          caption={`02 · AGENT & DOSSIER EVALUATION SUITE (${filtered.length})`}
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          density={density}
          onDensityChange={setDensity}
        />
      </section>

      {showNewEval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/80 px-4">
          <div className="w-full max-w-md border border-[var(--rule)] bg-[var(--card-bg)] p-6 rounded-lg space-y-4">
            <h3 className="font-display text-xl font-normal">
              Schedule Synthetic Evaluation
            </h3>
            <p className="text-xs text-[var(--foreground-muted)]">
              Evaluation manifests execute asynchronously against the synthetic temporal holdout suite.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewEval(false)}
                className="px-3.5 py-2 border border-[var(--rule)] font-mono text-xs rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
