'use client';

import React, { useState } from 'react';
import {
  Layers,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Plus,
  Building,
  Smartphone,
  UserCheck,
  ShieldCheck,
  Plug,
  ExternalLink,
} from 'lucide-react';

interface Connector {
  id: string;
  name: string;
  category: 'CORE_BANKING' | 'MFS_RAIL' | 'KYC_PROVIDER' | 'REGULATORY_GATEWAY';
  protocol: string;
  status: 'CONNECTED' | 'SYNCING' | 'IDLE';
  throughput: string;
  latency: string;
  lastSync: string;
  description: string;
}

const connectors: Connector[] = [
  {
    id: 'CONN-01',
    name: 'Infosys Finacle Core Banking Connector',
    category: 'CORE_BANKING',
    protocol: 'REST / ISO 8583 Adapter',
    status: 'CONNECTED',
    throughput: '1,420 TPS',
    latency: '8.4 ms',
    lastSync: '10s ago',
    description: 'Real-time transaction event ingestion and automated hold placement for commercial bank accounts.',
  },
  {
    id: 'CONN-02',
    name: 'bKash MFS Real-Time Ingestion Webhook',
    category: 'MFS_RAIL',
    protocol: 'Signed HMAC Webhook / HTTPS',
    status: 'CONNECTED',
    throughput: '3,850 TPS',
    latency: '11.2 ms',
    lastSync: 'Live Stream',
    description: 'Sliding window velocity ingestion, P2P transfer evaluation, and instant step-up challenge triggers.',
  },
  {
    id: 'CONN-03',
    name: 'Nagad Payment Gateway Ingestion Rail',
    category: 'MFS_RAIL',
    protocol: 'Event-Driven JSON Stream',
    status: 'CONNECTED',
    throughput: '2,100 TPS',
    latency: '9.8 ms',
    lastSync: 'Live Stream',
    description: 'Merchant payment monitoring, QR cashout surveillance, and agent SIM-box clustering.',
  },
  {
    id: 'CONN-04',
    name: 'Temenos Transact Enterprise Gateway',
    category: 'CORE_BANKING',
    protocol: 'gRPC / Kafka Topic',
    status: 'CONNECTED',
    throughput: '890 TPS',
    latency: '6.1 ms',
    lastSync: '1m ago',
    description: 'General ledger post-settlement audit reconciliation and corporate treasury flow monitoring.',
  },
  {
    id: 'CONN-05',
    name: 'Porichoy NID Biometric Verification Gateway',
    category: 'KYC_PROVIDER',
    protocol: 'Official Bangladesh Gov API',
    status: 'CONNECTED',
    throughput: '120 req/min',
    latency: '180 ms',
    lastSync: '3m ago',
    description: 'Instant national ID verification, photo facial match, and voter registry cross-check.',
  },
  {
    id: 'CONN-06',
    name: 'Bangladesh Bank NPSB / RTGS Switch Bridge',
    category: 'REGULATORY_GATEWAY',
    protocol: 'NPSB Host-to-Host ISO 20022',
    status: 'SYNCING',
    throughput: '450 TPS',
    latency: '14.5 ms',
    lastSync: '30s ago',
    description: 'Inter-bank fund transfer surveillance and statutory high-value remittance screening.',
  },
];

export default function EnterpriseIntegrationsPage() {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const filtered = connectors.filter(
    (c) => activeCategory === 'ALL' || c.category === activeCategory
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              ENTERPRISE INTEGRATION HUB
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              Core Banking &amp; MFS Connectors
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-[var(--accent-primary)]" />
            <span>Banking Connectors &amp; Webhook Hub</span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Pre-built native connectors for Finacle, Temenos, bKash, Nagad, Porichoy KYC &amp; NPSB settlement rails
          </p>
        </div>

        <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] hover:opacity-90 text-white shadow-xs transition-opacity cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add Custom Core Connector</span>
        </button>
      </div>

      {/* Ingestion & Dead-Letter Queue (DLQ) Health */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">INGESTION THROUGHPUT</span>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)] mt-1">8,710 TPS</div>
          <span className="text-[11px] text-emerald-400 font-mono">Aggregated across all rails</span>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">END-TO-END LATENCY</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">11.4 ms (p95)</div>
          <span className="text-[11px] text-[var(--foreground-muted)] font-mono">&lt;25ms statutory guarantee</span>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">INGESTION SUCCESS RATE</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">99.98%</div>
          <span className="text-[11px] text-[var(--foreground-muted)] font-mono">Zero unacknowledged events</span>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card">
          <span className="text-[10px] font-mono text-[var(--foreground-muted)] uppercase block">DEAD-LETTER QUEUE (DLQ)</span>
          <div className="text-2xl font-bold font-mono text-slate-400 mt-1">0 Failed</div>
          <span className="text-[11px] text-emerald-400 font-mono">Auto-reconciliation active</span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
        <span className="text-[var(--foreground-muted)] font-bold text-[10px] uppercase font-mono mr-1">Connector Category:</span>
        {['ALL', 'CORE_BANKING', 'MFS_RAIL', 'KYC_PROVIDER', 'REGULATORY_GATEWAY'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all border cursor-pointer ${
              activeCategory === cat
                ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                : 'bg-[var(--surface-hover)] text-[var(--foreground-muted)] border-[var(--card-border)] hover:text-[var(--foreground)]'
            }`}
          >
            {cat.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Connectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((conn) => (
          <div
            key={conn.id}
            className="p-5 rounded-2xl border border-[var(--card-border)] obsidian-card hover:border-[var(--card-border-hover)] transition-all flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border border-[var(--accent-primary)]/25">
                  {conn.category.replace(/_/g, ' ')}
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {conn.status}
                </span>
              </div>

              <h3 className="font-bold text-sm text-[var(--foreground)]">{conn.name}</h3>
              <p className="text-[11px] font-mono text-[var(--foreground-muted)] mt-0.5">{conn.protocol}</p>
              <p className="text-xs text-[var(--foreground-muted)] leading-relaxed mt-2.5">{conn.description}</p>
            </div>

            <div className="pt-3 border-t border-[var(--card-border)]/60 flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] block">Throughput</span>
                <span className="font-bold text-[var(--foreground)]">{conn.throughput}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] block">Latency</span>
                <span className="font-bold text-emerald-400">{conn.latency}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] block">Health</span>
                <span className="font-bold text-slate-300">{conn.lastSync}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}