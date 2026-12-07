'use client';

import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  Shield,
  FileCheck,
  Smartphone,
  Eye,
  RefreshCw,
} from 'lucide-react';

interface KYCApplication {
  id: string;
  customerName: string;
  nid: string;
  channel: string;
  facialMatchScore: number;
  livenessConfidence: number;
  ocrStatus: 'VERIFIED' | 'FLAGGED';
  decision: 'APPROVED' | 'MANUAL_REVIEW' | 'REJECTED';
  timestamp: string;
}

const mockKYCList: KYCApplication[] = [
  {
    id: 'KYC-88192',
    customerName: 'Tanvir Hossain',
    nid: '1992-2692-4410-00129',
    channel: 'bKash Mobile App',
    facialMatchScore: 99.1,
    livenessConfidence: 98.4,
    ocrStatus: 'VERIFIED',
    decision: 'APPROVED',
    timestamp: '12 mins ago',
  },
  {
    id: 'KYC-88191',
    customerName: 'Abdur Rashid',
    nid: '1984-1102-9930-88120',
    channel: 'Nagad Agent Assisted',
    facialMatchScore: 74.2,
    livenessConfidence: 68.0,
    ocrStatus: 'FLAGGED',
    decision: 'MANUAL_REVIEW',
    timestamp: '34 mins ago',
  },
  {
    id: 'KYC-88190',
    customerName: 'Farzana Akter',
    nid: '1996-4401-8821-33109',
    channel: 'Online Bank Web Portal',
    facialMatchScore: 98.7,
    livenessConfidence: 99.0,
    ocrStatus: 'VERIFIED',
    decision: 'APPROVED',
    timestamp: '1 hour ago',
  },
  {
    id: 'KYC-88189',
    customerName: 'Kamrul Hasan',
    nid: '1979-5501-2291-77401',
    channel: 'MFS Merchant Portal',
    facialMatchScore: 42.1,
    livenessConfidence: 35.5,
    ocrStatus: 'FLAGGED',
    decision: 'REJECTED',
    timestamp: '2 hours ago',
  },
];

export default function KYCManagementPage() {
  const [filter, setFilter] = useState('ALL');

  const filtered = mockKYCList.filter(
    (k) => filter === 'ALL' || k.decision === filter
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              IDENTITY &amp; E-KYC LIFECYCLE
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              Porichoy National ID Gateway
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-indigo-400" />
            <span>KYC Verification &amp; Biometric Lifecycle</span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Automated national identity validation, facial liveness confidence checks &amp; synthetic identity screening
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Gov Gateway Status: CONNECTED (99.8% Uptime)
          </span>
        </div>
      </div>

      {/* KYC KPI Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">TODAY'S INTAKE</span>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)] mt-1">1,428 Profiles</div>
          <span className="text-[11px] text-emerald-400 font-mono">100% Porichoy validated</span>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">AUTO-APPROVAL RATE</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">94.2%</div>
          <span className="text-[11px] text-[var(--foreground-muted)] font-mono">Liveness &gt; 95%</span>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">MANUAL REVIEW QUEUE</span>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">14 Pending</div>
          <span className="text-[11px] text-amber-400 font-mono">Requires L1 officer signoff</span>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">SYNTHETIC FRAUD BLOCKED</span>
          <div className="text-2xl font-bold font-mono text-red-400 mt-1">6 Attempted</div>
          <span className="text-[11px] text-[var(--foreground-muted)] font-mono">Deepfake facial injection</span>
        </div>
      </div>

      {/* KYC Table */}
      <div className="rounded-2xl border border-[var(--card-border)] obsidian-card overflow-hidden">
        <div className="p-4 border-b border-[var(--card-border)] bg-[var(--surface-hover)] flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--foreground)] font-mono uppercase text-[10px]">
            Live Ingestion Queue ({filtered.length})
          </span>
          <div className="flex items-center gap-1.5 font-mono">
            {['ALL', 'APPROVED', 'MANUAL_REVIEW', 'REJECTED'].map((btn) => (
              <button
                key={btn}
                onClick={() => setFilter(btn)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                  filter === btn
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-transparent text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                }`}
              >
                {btn.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-hover)] text-[var(--foreground-muted)] uppercase font-semibold text-[10px] tracking-wider border-b border-[var(--card-border)]">
              <tr>
                <th className="py-3 px-4">Application ID</th>
                <th className="py-3 px-4">Applicant Legal Name</th>
                <th className="py-3 px-4">NID Number</th>
                <th className="py-3 px-4">Ingestion Channel</th>
                <th className="py-3 px-4">Facial Match</th>
                <th className="py-3 px-4">Liveness Check</th>
                <th className="py-3 px-4">OCR Status</th>
                <th className="py-3 px-4">Decision</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]/50 font-mono-tabular">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[var(--accent-primary)]">
                    {item.id}
                  </td>
                  <td className="py-3 px-4 font-sans font-semibold text-[var(--foreground)]">
                    {item.customerName}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--foreground-muted)]">
                    {item.nid}
                  </td>
                  <td className="py-3 px-4 font-sans text-[var(--foreground-muted)]">
                    {item.channel}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={item.facialMatchScore > 90 ? 'text-emerald-400' : 'text-amber-400'}>
                      {item.facialMatchScore}%
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={item.livenessConfidence > 90 ? 'text-emerald-400' : 'text-amber-400'}>
                      {item.livenessConfidence}%
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      item.ocrStatus === 'VERIFIED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {item.ocrStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      item.decision === 'APPROVED'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : item.decision === 'MANUAL_REVIEW'
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        : 'bg-red-500/15 text-red-400 border border-red-500/30'
                    }`}>
                      {item.decision.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-[var(--foreground-muted)] font-mono text-[11px]">
                    {item.timestamp}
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