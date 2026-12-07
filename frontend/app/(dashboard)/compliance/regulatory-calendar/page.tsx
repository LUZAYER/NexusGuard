'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Download,
  CheckCircle,
  ExternalLink,
  Lock,
  ChevronRight,
  Send,
  Building,
} from 'lucide-react';

interface Obligation {
  id: string;
  title: string;
  authority: string;
  deadline: string;
  remainingTime: string;
  status: 'PENDING_SUBMISSION' | 'DRAFT_IN_REVIEW' | 'SUBMITTED' | 'ACKNOWLEDGED';
  assignedLead: string;
  severity: 'HIGH' | 'CRITICAL' | 'MEDIUM';
}

const obligations: Obligation[] = [
  {
    id: 'REG-2026-001',
    title: 'BFIU Suspicious Transaction Report (STR #8819)',
    authority: 'Bangladesh Financial Intelligence Unit (BFIU)',
    deadline: '2026-11-28 18:00 UTC',
    remainingTime: '13h 42m remaining',
    status: 'DRAFT_IN_REVIEW',
    assignedLead: 'Rafiqul Islam (Lead MLRO)',
    severity: 'CRITICAL',
  },
  {
    id: 'REG-2026-002',
    title: 'Monthly Cash Transaction Report (CTR) - November 2026',
    authority: 'Bangladesh Bank Core Banking Supervision',
    deadline: '2026-12-07 23:59 UTC',
    remainingTime: '9 days remaining',
    status: 'PENDING_SUBMISSION',
    assignedLead: 'Farhana Yasmin (Compliance Officer)',
    severity: 'HIGH',
  },
  {
    id: 'REG-2026-003',
    title: 'AML/CFT Model Validation & Fairness Audit Report',
    authority: 'Internal Audit & External Oversight Committee',
    deadline: '2026-12-15 17:00 UTC',
    remainingTime: '17 days remaining',
    status: 'PENDING_SUBMISSION',
    assignedLead: 'Tanvir Hossain (Head of AI Risk)',
    severity: 'MEDIUM',
  },
  {
    id: 'REG-2026-004',
    title: 'BFIU Sanctions Circular 14/2026 Compliance Confirmation',
    authority: 'Bangladesh Financial Intelligence Unit (BFIU)',
    deadline: '2026-11-20 12:00 UTC',
    remainingTime: 'Completed',
    status: 'ACKNOWLEDGED',
    assignedLead: 'Rafiqul Islam (Lead MLRO)',
    severity: 'HIGH',
  },
];

export default function RegulatoryCalendarPage() {
  const [downloading, setDownloading] = useState(false);

  const handleExportEvidence = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      alert('Official BFIU Compliance Evidence Dossier exported with cryptographic SHA-256 seal.');
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              REGULATORY COMPLIANCE WORKSPACE
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              BFIU &amp; FATF Statutory Calendar
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-400" />
            <span>Regulatory Obligations &amp; STR Tracker</span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Statutory filing countdowns, mandatory STR/SAR deadlines &amp; central bank examination evidence vault
          </p>
        </div>

        <button
          onClick={handleExportEvidence}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-white text-xs font-bold shadow-xs transition-opacity cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Compiling Pack...' : 'Export BFIU Audit Pack'}</span>
        </button>
      </div>

      {/* Mandatory Statutory Timers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-2">
          <div className="flex items-center justify-between text-xs text-red-400 font-mono font-bold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 animate-pulse" />
              STR 24H FILING DEADLINE
            </span>
            <span>CRITICAL</span>
          </div>
          <div className="text-2xl font-black font-mono text-red-400">
            13h 42m 18s
          </div>
          <p className="text-xs text-slate-300">
            STR #8819 under Money Laundering Prevention Act, 2012. L2 MLRO sign-off required.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-2">
          <div className="flex items-center justify-between text-xs text-amber-400 font-mono font-bold">
            <span className="flex items-center gap-1.5">
              <Building className="w-4 h-4" />
              CTR MONTHLY REPORT
            </span>
            <span>DEC 7</span>
          </div>
          <div className="text-2xl font-black font-mono text-[var(--foreground)]">
            ৳ 48.2M BDT
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            34 Cash Transactions exceeding statutory threshold of ৳ 1,000,000 BDT in current cycle.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-mono font-bold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              STATUTORY COMPLIANCE RATE
            </span>
            <span>100%</span>
          </div>
          <div className="text-2xl font-black font-mono text-emerald-400">
            Zero Overdue
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            All prior 18 quarterly returns acknowledged by Bangladesh Financial Intelligence Unit.
          </p>
        </div>
      </div>

      {/* Obligations Table */}
      <div className="rounded-2xl border border-[var(--card-border)] obsidian-card overflow-hidden">
        <div className="p-4 border-b border-[var(--card-border)] bg-[var(--surface-hover)] flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--foreground)] font-mono uppercase text-[10px]">
            Upcoming Compliance &amp; Regulatory Filings ({obligations.length})
          </span>
          <span className="text-[10px] text-[var(--foreground-muted)] font-mono">
            Regulatory Authority: Bangladesh Bank / BFIU
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-hover)] text-[var(--foreground-muted)] uppercase font-semibold text-[10px] tracking-wider border-b border-[var(--card-border)]">
              <tr>
                <th className="py-3 px-4">Filing Code</th>
                <th className="py-3 px-4">Obligation Title</th>
                <th className="py-3 px-4">Supervisory Authority</th>
                <th className="py-3 px-4">Statutory Deadline</th>
                <th className="py-3 px-4">Countdown</th>
                <th className="py-3 px-4">Assigned MLRO</th>
                <th className="py-3 px-4">Filing Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]/50 font-mono-tabular">
              {obligations.map((ob) => (
                <tr key={ob.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[var(--accent-primary)]">
                    {ob.id}
                  </td>
                  <td className="py-3 px-4 font-sans font-semibold text-[var(--foreground)]">
                    {ob.title}
                  </td>
                  <td className="py-3 px-4 font-sans text-[var(--foreground-muted)]">
                    {ob.authority}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--foreground)]">
                    {ob.deadline}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={ob.status === 'ACKNOWLEDGED' ? 'text-slate-400' : 'text-amber-400'}>
                      {ob.remainingTime}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-sans text-indigo-400 font-semibold">
                    {ob.assignedLead}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      ob.status === 'ACKNOWLEDGED'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : ob.status === 'DRAFT_IN_REVIEW'
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                    }`}>
                      {ob.status.replace(/_/g, ' ')}
                    </span>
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