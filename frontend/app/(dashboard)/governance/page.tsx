"use client";

import React from "react";
import { CheckCircle, Lock } from "lucide-react";

const POLICIES = [
  { name: "Max Reasoning Loop", type: "Safety", limit: "15 steps", pct: 100 },
  { name: "Prompt Sanitizer", type: "Security", limit: "Regex + Token", pct: 100 },
  { name: "Inference Cost Cap", type: "Budget", limit: "$50 / hr", pct: 100 },
  { name: "Human Freeze Gate", type: "Compliance", limit: "Score >= 80", pct: 100 },
  { name: "PII Salt + Hash", type: "Privacy", limit: "SHA-256", pct: 100 },
];

const NIST = [
  { id: "GOVERN-1.1", title: "Regulatory Mapping", ref: "BFIU · FATF" },
  { id: "MAP-1.2", title: "MFS Context Calibration", ref: "21.5M Corpus" },
  { id: "MEASURE-2.3", title: "PR-AUC & Brier Holdout", ref: "0.9808 PR-AUC" },
  { id: "MANAGE-3.1", title: "4-Eyes Quarantine", ref: "SHA-256 Sealed" },
];

export default function GovernancePage() {
  return (
    <div className="space-y-6 w-full pb-10">
      <div className="border-b border-[var(--rule)] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            NIST AI RMF 1.0 · GUARDRAILS
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Policy &amp; Control Matrix
          </h1>
        </div>
        <span className="font-mono text-xs text-[var(--verdigris-text)] border border-[var(--rule)] bg-[var(--card-bg)] px-2.5 py-1">
          ✓ 5 / 5 ENFORCED
        </span>
      </div>

      <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--rule)] bg-[var(--background)] font-mono text-xs uppercase text-[var(--foreground-muted)]">
              <th className="py-3 px-4">Control</th>
              <th className="py-3 px-4">Domain</th>
              <th className="py-3 px-4">Threshold</th>
              <th className="py-3 px-4 text-right">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--rule)] font-mono">
            {POLICIES.map((p) => (
              <tr key={p.name}>
                <td className="py-3 px-4 font-medium text-[var(--foreground)] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[var(--brass-text)]" />
                  <span>{p.name}</span>
                </td>
                <td className="py-3 px-4 text-[var(--brass-text)]">{p.type}</td>
                <td className="py-3 px-4 text-[var(--foreground-muted)]">{p.limit}</td>
                <td className="py-3 px-4 text-right text-[var(--verdigris-text)]">✓ ENFORCED</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[var(--rule)] bg-[var(--card-bg)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]">
        {NIST.map((item) => (
          <div key={item.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-[var(--brass-text)]">{item.id}</span>
              <span className="text-[var(--verdigris-text)] flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> VERIFIED
              </span>
            </div>
            <div className="text-sm font-medium text-[var(--foreground)]">{item.title}</div>
            <div className="font-mono text-xs text-[var(--foreground-muted)]">{item.ref}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
