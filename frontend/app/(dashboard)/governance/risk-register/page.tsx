'use client';

import React from 'react';
import {
  Scale,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  TrendingDown,
  Layers,
  CheckCircle,
  FileText,
  Plus,
} from 'lucide-react';

interface RiskEntry {
  id: string;
  typology: string;
  category: 'OPERATIONAL' | 'FINANCIAL_CRIME' | 'REGULATORY' | 'MODEL_RISK';
  inherentRisk: 'VERY HIGH' | 'HIGH' | 'MEDIUM';
  controlName: string;
  controlEffectiveness: 'EFFECTIVE' | 'PARTIALLY EFFECTIVE';
  residualRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  appetiteThreshold: string;
  currentExposure: string;
  kri: string;
}

const riskRegister: RiskEntry[] = [
  {
    id: 'RSK-01',
    typology: 'SIM-Box & Telephony Proxy Mule Infiltration',
    category: 'FINANCIAL_CRIME',
    inherentRisk: 'VERY HIGH',
    controlName: 'WalletGuard Telco Velocity & Geolocation Anomaly Filter',
    controlEffectiveness: 'EFFECTIVE',
    residualRisk: 'LOW',
    appetiteThreshold: '< 0.05% of Volume',
    currentExposure: '0.012% of Volume',
    kri: 'Device Fingerprint Velocity (>5 OTPs/min)',
  },
  {
    id: 'RSK-02',
    typology: 'Coordinated Multi-Hop Money Mule Cycles',
    category: 'FINANCIAL_CRIME',
    inherentRisk: 'VERY HIGH',
    controlName: 'NetworkX Directed Cycle Detection & FastMCP Real-Time Scorer',
    controlEffectiveness: 'EFFECTIVE',
    residualRisk: 'LOW',
    appetiteThreshold: '< ৳ 500,000 / month',
    currentExposure: '৳ 142,000 in review',
    kri: 'Graph Cycle Length <= 4 & Centrality > 0.8',
  },
  {
    id: 'RSK-03',
    typology: 'Account Takeover (ATO) via Credential Stuffing',
    category: 'OPERATIONAL',
    inherentRisk: 'HIGH',
    controlName: 'Behavioral Biometrics (Keystroke & Mouse Trajectory Jitter)',
    controlEffectiveness: 'EFFECTIVE',
    residualRisk: 'LOW',
    appetiteThreshold: '< 10 ATO incidents / month',
    currentExposure: '2 intercepted this month',
    kri: 'Dwell Time Deviation > 300% from Baseline',
  },
  {
    id: 'RSK-04',
    typology: 'Structuring / Smurfing below BDT 100k Threshold',
    category: 'REGULATORY',
    inherentRisk: 'HIGH',
    controlName: 'Sliding Window Ingestion (1h, 24h, 7d Rolling Aggregators)',
    controlEffectiveness: 'PARTIALLY EFFECTIVE',
    residualRisk: 'MEDIUM',
    appetiteThreshold: 'Zero undetected BFIU audit citations',
    currentExposure: 'Zero citations YTD',
    kri: 'Counterparty Fan-out Ratio > 8:1',
  },
  {
    id: 'RSK-05',
    typology: 'TreeSHAP & LightGBM Model Concept Drift',
    category: 'MODEL_RISK',
    inherentRisk: 'HIGH',
    controlName: 'Population Stability Index (PSI) Drift Monitor & Retraining Gate',
    controlEffectiveness: 'EFFECTIVE',
    residualRisk: 'LOW',
    appetiteThreshold: 'PSI < 0.25 (Stable)',
    currentExposure: 'PSI = 0.068 (Stable)',
    kri: 'Daily Distribution Shift on 16 Feature Inputs',
  },
];

export default function RiskRegisterPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              ENTERPRISE RISK MANAGEMENT (ERM)
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              Board Risk Committee Oversight
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Scale className="w-6 h-6 text-indigo-400" />
            <span>Institutional Risk Register &amp; Appetite Limits</span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Enterprise financial crime risk matrix, control effectiveness evaluation &amp; key risk indicator (KRI) benchmarks
          </p>
        </div>

        <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] hover:opacity-90 text-white shadow-xs transition-opacity cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add Typology Assessment</span>
        </button>
      </div>

      {/* Risk Appetite vs Incurred Exposure Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-2">
          <span className="text-xs font-mono font-bold text-emerald-400 block uppercase">
            OVERALL RESIDUAL RISK PROFILE
          </span>
          <div className="text-2xl font-black font-mono text-emerald-400">
            LOW (WITHIN APPETITE)
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            All 5 critical financial crime typologies mitigated below Board risk tolerance thresholds.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-2">
          <span className="text-xs font-mono font-bold text-blue-400 block uppercase">
            CONTROL EFFECTIVENESS RATIO
          </span>
          <div className="text-2xl font-black font-mono text-[var(--foreground)]">
            92.4% EFFECTIVE
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            Evaluated by automated daily test harness against 21,500,000 baseline transaction cases across 2,050,000+ accounts.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-2">
          <span className="text-xs font-mono font-bold text-amber-400 block uppercase">
            ACTIVE WATCHLIST EXPOSURE
          </span>
          <div className="text-2xl font-black font-mono text-amber-400">
            ৳ 142k HELD IN REVIEW
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            Zero financial loss incurred due to automated pre-clearing hold on suspected mule ring nodes.
          </p>
        </div>
      </div>

      {/* Risk Matrix Table */}
      <div className="rounded-2xl border border-[var(--card-border)] obsidian-card overflow-hidden">
        <div className="p-4 border-b border-[var(--card-border)] bg-[var(--surface-hover)] flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--foreground)] font-mono uppercase text-[10px]">
            Financial Crime &amp; AML Risk Register Matrix ({riskRegister.length})
          </span>
          <span className="text-[10px] text-[var(--foreground-muted)] font-mono">
            Methodology: ISO 31000 / FATF Risk-Based Approach
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-hover)] text-[var(--foreground-muted)] uppercase font-semibold text-[10px] tracking-wider border-b border-[var(--card-border)]">
              <tr>
                <th className="py-3 px-4">Risk ID</th>
                <th className="py-3 px-4">Risk Typology &amp; Threat</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Inherent Risk</th>
                <th className="py-3 px-4">Key Mitigating Control</th>
                <th className="py-3 px-4">Control Status</th>
                <th className="py-3 px-4">Residual Risk</th>
                <th className="py-3 px-4">Appetite Limit</th>
                <th className="py-3 px-4">Current Exposure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]/50 font-mono-tabular">
              {riskRegister.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[var(--accent-primary)]">
                    {r.id}
                  </td>
                  <td className="py-3 px-4 font-sans font-semibold text-[var(--foreground)] max-w-xs">
                    <div>{r.typology}</div>
                    <div className="text-[10px] text-[var(--foreground-muted)] font-mono mt-0.5">{r.kri}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[10px] text-[var(--foreground-muted)]">
                    {r.category}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                      {r.inherentRisk}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-sans text-xs text-slate-300 max-w-xs">
                    {r.controlName}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {r.controlEffectiveness}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      r.residualRisk === 'LOW'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}>
                      {r.residualRisk}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[var(--foreground-muted)]">
                    {r.appetiteThreshold}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] font-bold text-emerald-400">
                    {r.currentExposure}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}