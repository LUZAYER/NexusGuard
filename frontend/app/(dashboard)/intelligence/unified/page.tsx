'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  Activity,
  UserCheck,
  GitBranch,
  ShieldCheck,
  Bot,
  Scale,
  Clock,
  ArrowRight,
  AlertTriangle,
  CheckCircle,
  FileText,
  Smartphone,
  Layers,
  ChevronRight,
  Send,
  Eye,
  Lock,
  RefreshCw,
  ExternalLink,
  Info,
} from 'lucide-react';

export default function UnifiedCrimeIntelligencePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'network' | 'biometrics' | 'ai_dossier'>('overview');
  const [stepUpSent, setStepUpSent] = useState(false);
  const [makerCheckerStatus, setMakerCheckerStatus] = useState<'pending' | 'escalated' | 'approved'>('pending');

  const incident = {
    code: 'INC-2026-8819',
    timestamp: '2026-11-28 00:24:18 UTC',
    slaRemaining: '14h 36m to BFIU filing window',
    overallRisk: 94.8,
    actionTier: 'HOLD_FOR_REVIEW',
    transaction: {
      id: 'TXN-982173',
      amount: '৳ 145,000 BDT',
      amountUsd: '$1,208.33 USD',
      channel: 'MFS App (bKash Rail)',
      senderWallet: 'WAL-9821 (01712-998811)',
      recipientWallet: 'WAL-5512 (01823-441199)',
      lightgbmScore: 0.942,
      latency: '11.4 ms',
    },
    customer: {
      id: 'CUST-84910',
      name: 'Tanvir Hossain',
      nid: '1992-2692-4410-00129',
      kycTier: 'Tier 2 (Enhanced Verified)',
      riskScore: 88,
      accountAge: '4 months',
      previousAlerts: 2,
    },
    device: {
      fingerprint: 'fp_a9b1c8f42d001',
      deviceModel: 'Xiaomi Redmi Note 12',
      ipAddress: '103.239.252.14 (Dhaka, AS132179)',
      vpnDetected: true,
      keystrokeDwellDeviation: '+340% (Bot flight profile)',
      mouseJitterEntropy: '0.12 (Automated script curve)',
      atoRiskScore: 89.6,
    },
    network: {
      syndicateCluster: 'Mule Ring Beta-7',
      hopDistance: '3 Hops to Known Cashout Hub',
      cycleDetected: true,
      cycleLength: 4,
      betweennessCentrality: 0.841,
      networkRiskScore: 96.1,
    },
    sanctions: {
      status: 'CLEAN',
      pepMatch: false,
      ofacScore: 0.0,
      bfiuWatchlistScore: 0.0,
    },
    aiInvestigation: {
      leadInvestigator: 'Sentinel AI Forensic Agent v2.4',
      confidence: '98.2%',
      reasonCodes: [
        { code: 'RC-04', en: 'Sudden velocity spike (>1400% above 30d baseline)', bn: '৩০ দিনের স্বাভাবিক গড়ের চেয়ে হঠাৎ ১৪০০%+ লেনদেন বৃদ্ধি' },
        { code: 'RC-08', en: 'New unregistered device hash originating behind commercial VPN', bn: 'বাণিজ্যিক ভিপিএন এর আড়ালে নতুন আনরেজিস্টার্ড ডিভাইস শনাক্ত' },
        { code: 'RC-12', en: 'Circular fund routing detected across 4 intermediary mule wallets', bn: '৪টি মধ্যবর্তী মিউল ওয়ালেটের মধ্যে চক্রাকার অর্থ স্থানান্তর শনাক্ত' },
      ],
      recommendation: 'Immediate freeze of WAL-5512 beneficiary cashout; dispatch silent biometric step-up to WAL-9821; prepare BFIU STR filing.',
    },
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/20">
              UNIFIED FINANCIAL CRIME DOSSIER
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              FRAML Cross-Engine Synthesis
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-3">
            <span>Incident {incident.code}</span>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 font-bold">
              CRITICAL RISK ({incident.overallRisk}%)
            </span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1 flex items-center gap-3">
            <span>Flagged: {incident.timestamp}</span>
            <span>&bull;</span>
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              SLA: {incident.slaRemaining}
            </span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setStepUpSent(true)}
            disabled={stepUpSent}
            className="px-3 py-2 rounded-xl text-xs font-bold border border-[var(--card-border)] obsidian-card text-[var(--foreground)] hover:border-[var(--card-border-hover)] flex items-center gap-1.5 transition-all"
          >
            <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
            <span>{stepUpSent ? 'Step-Up Dispatched' : 'Challenge Step-Up'}</span>
          </button>

          <button
            onClick={() => setMakerCheckerStatus('escalated')}
            className={`px-3 py-2 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-1.5 ${
              makerCheckerStatus === 'escalated'
                ? 'bg-amber-600 hover:bg-amber-500'
                : 'bg-[var(--accent-primary)] hover:opacity-90'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>
              {makerCheckerStatus === 'escalated'
                ? 'Awaiting MLRO Signoff (4-Eyes)'
                : 'Escalate to Maker-Checker'}
            </span>
          </button>
        </div>
      </div>

      {/* 5-Pillar Unified Risk Scoreboard */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Pillar 1: ML Score */}
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)] mb-1">
            <span className="font-semibold flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              Transaction ML
            </span>
            <span className="font-mono text-[10px] text-emerald-400">{incident.transaction.latency}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-red-400">
            {(incident.transaction.lightgbmScore * 100).toFixed(1)}%
          </div>
          <p className="text-[11px] text-[var(--foreground-muted)] mt-1 truncate">
            LightGBM calibrated risk
          </p>
        </div>

        {/* Pillar 2: Customer 360 */}
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)] mb-1">
            <span className="font-semibold flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
              Customer Risk
            </span>
            <span className="font-mono text-[10px] text-amber-400">{incident.customer.kycTier.split(' ')[0]}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {incident.customer.riskScore}%
          </div>
          <p className="text-[11px] text-[var(--foreground-muted)] mt-1 truncate">
            {incident.customer.previousAlerts} prior alert flags
          </p>
        </div>

        {/* Pillar 3: Device / ATO */}
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)] mb-1">
            <span className="font-semibold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              WalletGuard ATO
            </span>
            <span className="font-mono text-[10px] text-red-400">VPN ON</span>
          </div>
          <div className="text-2xl font-bold font-mono text-red-400">
            {incident.device.atoRiskScore}%
          </div>
          <p className="text-[11px] text-[var(--foreground-muted)] mt-1 truncate">
            Keystroke bot profile
          </p>
        </div>

        {/* Pillar 4: Network Graph */}
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)] mb-1">
            <span className="font-semibold flex items-center gap-1">
              <GitBranch className="w-3.5 h-3.5 text-purple-400" />
              Mule Syndicate
            </span>
            <span className="font-mono text-[10px] text-red-400">CYCLE</span>
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {incident.network.networkRiskScore}%
          </div>
          <p className="text-[11px] text-[var(--foreground-muted)] mt-1 truncate">
            {incident.network.syndicateCluster}
          </p>
        </div>

        {/* Pillar 5: Sanctions & PEP */}
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)] mb-1">
            <span className="font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Sanctions / PEP
            </span>
            <span className="font-mono text-[10px] text-emerald-400">UN/OFAC</span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            0.0%
          </div>
          <p className="text-[11px] text-[var(--foreground-muted)] mt-1 truncate">
            Clean watchlist pass
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--card-border)] pb-2 text-xs">
        {[
          { id: 'overview', label: '1. Forensic Overview & AI SAR' },
          { id: 'network', label: '2. ScamShield Mule Topology (4-Cycle)' },
          { id: 'biometrics', label: '3. WalletGuard Flight Recorder' },
          { id: 'ai_dossier', label: '4. Autonomous Case Dossier' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Transaction & AI Reasoning */}
          <div className="lg:col-span-2 space-y-6">
            {/* Core Transaction Card */}
            <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[var(--foreground-muted)] uppercase">
                  Flagged Transaction Context
                </span>
                <span className="text-xs font-mono font-bold text-[var(--accent-primary)]">
                  {incident.transaction.id}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-[var(--foreground-muted)] block uppercase font-mono">Amount</span>
                  <span className="text-lg font-bold text-[var(--foreground)] font-mono">{incident.transaction.amount}</span>
                  <span className="text-[10px] text-[var(--foreground-muted)] block font-mono">({incident.transaction.amountUsd})</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--foreground-muted)] block uppercase font-mono">Originator Wallet</span>
                  <span className="font-bold text-[var(--foreground)] font-mono">{incident.transaction.senderWallet}</span>
                  <span className="text-[10px] text-indigo-400 block font-semibold">{incident.customer.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--foreground-muted)] block uppercase font-mono">Beneficiary Wallet</span>
                  <span className="font-bold text-red-400 font-mono">{incident.transaction.recipientWallet}</span>
                  <span className="text-[10px] text-red-400/80 block font-semibold">Flagged Mule Node</span>
                </div>
              </div>
            </div>

            {/* TreeSHAP Bilingual Reason Codes */}
            <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  TreeSHAP Explainable Feature Attributions
                </span>
                <span className="text-[10px] font-mono text-[var(--foreground-muted)]">Bilingual Regulatory Codes</span>
              </div>

              <div className="space-y-2.5">
                {incident.aiInvestigation.reasonCodes.map((rc) => (
                  <div key={rc.code} className="p-3 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] flex items-start gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border border-[var(--accent-primary)]/30 shrink-0 mt-0.5">
                      {rc.code}
                    </span>
                    <div className="space-y-0.5 flex-1">
                      <p className="text-xs font-semibold text-[var(--foreground)]">{rc.en}</p>
                      <p className="text-xs text-[var(--foreground-muted)] font-serif">{rc.bn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Forensic Recommendation */}
            <div className="p-5 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-indigo-400 uppercase flex items-center gap-1.5">
                  <Bot className="w-4 h-4" />
                  Autonomous Compliance Recommendation
                </span>
                <span className="text-[10px] font-mono text-indigo-300">Confidence: {incident.aiInvestigation.confidence}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                {incident.aiInvestigation.recommendation}
              </p>
            </div>
          </div>

          {/* Right Col: Customer 360 & Maker-Checker Status */}
          <div className="space-y-6">
            {/* Customer 360 Mini-Card */}
            <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[var(--foreground-muted)] uppercase">
                  Customer 360 Snapshot
                </span>
                <Link
                  href={`/intelligence/customers/${incident.customer.id}`}
                  className="text-xs text-[var(--accent-primary)] font-bold hover:underline inline-flex items-center gap-1"
                >
                  Full 360 Profile <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-[var(--card-border)]">
                  <span className="text-[var(--foreground-muted)]">Full Name:</span>
                  <span className="font-semibold text-[var(--foreground)]">{incident.customer.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--card-border)]">
                  <span className="text-[var(--foreground-muted)]">National ID (NID):</span>
                  <span className="font-mono text-[var(--foreground)]">{incident.customer.nid}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--card-border)]">
                  <span className="text-[var(--foreground-muted)]">KYC Standing:</span>
                  <span className="font-semibold text-emerald-400">{incident.customer.kycTier}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--card-border)]">
                  <span className="text-[var(--foreground-muted)]">Account Longevity:</span>
                  <span className="font-mono text-[var(--foreground)]">{incident.customer.accountAge}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[var(--foreground-muted)]">Sanctions List Check:</span>
                  <span className="font-bold text-emerald-400">PASSED (CLEAN)</span>
                </div>
              </div>
            </div>

            {/* Maker-Checker Workflow Card */}
            <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-3">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase flex items-center gap-1.5">
                <Scale className="w-4 h-4" />
                Maker-Checker Governance (4-Eyes)
              </span>

              <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                Irreversible wallet freeze actions and BFIU STR filings require secondary MLRO sign-off under Bangladesh Bank AML Circular 24/2024.
              </p>

              <div className="p-3 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] text-xs space-y-2 font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--foreground-muted)]">Maker (Analyst L1):</span>
                  <span className="font-bold text-emerald-400">Rafiqul Islam (Signed)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--foreground-muted)]">Checker (MLRO L2):</span>
                  <span className={`font-bold ${makerCheckerStatus === 'escalated' ? 'text-amber-400' : 'text-slate-400'}`}>
                    {makerCheckerStatus === 'escalated' ? 'Pending MLRO Review' : 'Not Escalated'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Network Topology */}
      {activeTab === 'network' && (
        <div className="p-6 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)]">ScamShield Multi-Hop Cycle Visualization</h3>
              <p className="text-xs text-[var(--foreground-muted)]">NetworkX cycle detection identified a 4-node circular wash ring around target wallet.</p>
            </div>
            <Link
              href="/intelligence/network"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              Open Full Interactive Graph <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="text-center z-10 space-y-2">
              <GitBranch className="w-10 h-10 text-purple-400 mx-auto animate-pulse" />
              <div className="font-mono text-xs text-white font-bold">
                Mule Ring Beta-7: [WAL-9821] &rarr; [WAL-5512] &rarr; [WAL-3301] &rarr; [WAL-1002] &rarr; [WAL-9821]
              </div>
              <p className="text-[11px] text-slate-400 max-w-md mx-auto">
                Total circular volume: ৳ 420,000 BDT moved across 32 minutes. Betweenness centrality: 0.841.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Biometrics */}
      {activeTab === 'biometrics' && (
        <div className="p-6 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
          <h3 className="text-sm font-bold text-[var(--foreground)]">WalletGuard Behavioral Biometrics Flight Recorder</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)]">
              <span className="text-[var(--foreground-muted)] text-[10px] block">KEYSTROKE DWELL TIME</span>
              <span className="text-lg font-bold text-red-400 mt-1 block">42 ms (Fixed Script)</span>
              <span className="text-[11px] text-[var(--foreground-muted)]">Human baseline: 120-210 ms</span>
            </div>
            <div className="p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)]">
              <span className="text-[var(--foreground-muted)] text-[10px] block">MOUSE TRAJECTORY JITTER</span>
              <span className="text-lg font-bold text-red-400 mt-1 block">0.12 Entropy</span>
              <span className="text-[11px] text-[var(--foreground-muted)]">Synthetic linear interpolation</span>
            </div>
            <div className="p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)]">
              <span className="text-[var(--foreground-muted)] text-[10px] block">HARDWARE FINGERPRINT</span>
              <span className="text-lg font-bold text-amber-400 mt-1 block">fp_a9b1c8f42d001</span>
              <span className="text-[11px] text-[var(--foreground-muted)]">First seen 12 minutes ago</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: AI Dossier */}
      {activeTab === 'ai_dossier' && (
        <div className="p-6 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--foreground)]">Autonomous Suspicious Activity Report (SAR) Filing</h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
              BFIU FIU-IND Compliant
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-slate-300 leading-relaxed space-y-3 border border-slate-800">
            <p className="text-indigo-400 font-bold">--- OFFICIAL BFIU SUSPICIOUS ACTIVITY REPORT DOSSIER ---</p>
            <p><strong>SUBJECT:</strong> {incident.customer.name} (NID: {incident.customer.nid})</p>
            <p><strong>ALERT REASON:</strong> High-frequency smurfing and circular mule transfers exceeding statutory threshold of ৳ 100,000 BDT within 60 minutes.</p>
            <p><strong>EVIDENCE ATTRIBUTION:</strong> TreeSHAP isolated 3 dominant risk vectors: abnormal velocity surge (RC-04), non-custodial VPN device origin (RC-08), and closed cycle topology in Mule Ring Beta-7 (RC-12).</p>
            <p><strong>RECOMMENDED REGULATORY ACTION:</strong> Temporary freeze under Section 23 of Money Laundering Prevention Act, 2012.</p>
          </div>
        </div>
      )}
    </div>
  );
}