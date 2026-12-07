'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  UserCheck,
  ShieldAlert,
  ShieldCheck,
  CreditCard,
  Phone,
  Calendar,
  Layers,
  Activity,
  Clock,
  FileText,
  AlertTriangle,
  Plus,
  Send,
  ExternalLink,
} from 'lucide-react';

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = (params?.id as string) || 'CUST-84910';

  const [notes, setNotes] = useState([
    {
      id: 1,
      author: 'Rafiqul Islam (Senior AML Analyst)',
      date: '2026-11-27 19:40 UTC',
      text: 'Customer received ৳ 145,000 from high-risk mule ring wallet WAL-5512. Rapid outbound cashout attempt triggered automated hold.',
    },
    {
      id: 2,
      author: 'Automated KYC Engine',
      date: '2026-07-15 10:12 UTC',
      text: 'Biometric liveness verification completed via Porichoy NID gateway. Match confidence: 99.1%. Upgraded to Tier 2.',
    },
  ]);
  const [newNoteText, setNewNoteText] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setNotes([
      ...notes,
      {
        id: Date.now(),
        author: 'Current Operator (L1 Analyst)',
        date: 'Just now',
        text: newNoteText.trim(),
      },
    ]);
    setNewNoteText('');
  };

  const customer = {
    id: customerId,
    name: 'Tanvir Hossain',
    nid: '1992-2692-4410-00129',
    dob: '1992-04-12 (Age 34)',
    phone: '+880 1712-998811',
    email: 'tanvir.hossain92@gmail.com',
    address: 'House 42, Road 11, Banani, Dhaka-1213, Bangladesh',
    kycStatus: 'Tier 2 (Enhanced Verified)',
    riskRating: 'CRITICAL',
    riskScore: 88,
    assignedOfficer: 'Rafiqul Islam (Lead MLRO)',
    sanctionsScreening: 'CLEAN (Checked against UN, OFAC, BFIU 2026)',
    linkedAccounts: [
      { type: 'bKash Personal', code: 'WAL-9821', phone: '+880 1712-998811', balance: '৳ 145,210', status: 'ON HOLD', risk: 'HIGH' },
      { type: 'Nagad Merchant', code: 'WAL-9822', phone: '+880 1712-998812', balance: '৳ 82,400', status: 'ACTIVE', risk: 'MEDIUM' },
      { type: 'Brac Bank Current', code: 'ACC-1501-2091', phone: '+880 1712-998811', balance: '৳ 390,000', status: 'ACTIVE', risk: 'LOW' },
      { type: 'City Bank Visa Debit', code: 'CARD-4410', phone: '+880 1712-998811', balance: 'N/A', status: 'ACTIVE', risk: 'LOW' },
    ],
    riskTimeline: [
      { date: '2026-11-28 00:24', event: 'Velocity Spike Flag (RC-04)', risk: 88, desc: 'Outbound cashout of ৳ 145,000 attempted within 4 minutes of inbound transfer.' },
      { date: '2026-11-27 23:58', event: 'Unregistered Device Ingestion', risk: 72, desc: 'Login from Xiaomi Redmi Note 12 behind commercial VPN proxy in Dhaka.' },
      { date: '2026-10-14 14:10', event: 'High Value Threshold Cleared', risk: 35, desc: 'Transfer of ৳ 80,000 verified with OTP challenge.' },
      { date: '2026-07-15 10:12', event: 'KYC Biometric Verification', risk: 12, desc: 'NID Porichoy identity match confirmed.' },
    ],
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back button and title */}
      <div>
        <Link
          href="/intelligence/customers"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] mb-3 font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Customer 360° Repository</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                CUSTOMER 360° ENTITY PROFILE
              </span>
              <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
                {customer.id}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-3">
              <span>{customer.name}</span>
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 font-bold">
                {customer.riskRating} RISK ({customer.riskScore}%)
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/intelligence/unified"
              className="px-3 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Inspect Active Incident</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Grid: Left Profile Card, Right Accounts & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Customer Core Details */}
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-[var(--card-border)]">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 flex items-center justify-center text-[var(--accent-primary)] font-bold text-lg">
                {customer.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <h3 className="font-bold text-sm text-[var(--foreground)]">{customer.name}</h3>
                <p className="text-xs text-[var(--foreground-muted)] font-mono">{customer.id}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">National ID (Smart NID)</span>
                <span className="font-mono font-bold text-[var(--foreground)]">{customer.nid}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">Date of Birth</span>
                <span className="font-sans text-[var(--foreground)]">{customer.dob}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">Primary Phone</span>
                <span className="font-mono text-[var(--foreground)]">{customer.phone}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">Email Address</span>
                <span className="font-sans text-[var(--foreground)]">{customer.email}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">Residential Address</span>
                <span className="font-sans text-[var(--foreground)] leading-relaxed">{customer.address}</span>
              </div>
              <div className="pt-2 border-t border-[var(--card-border)]">
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">KYC Verification Tier</span>
                <span className="font-semibold text-emerald-400">{customer.kycStatus}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">Sanctions & PEP Status</span>
                <span className="font-semibold text-emerald-400">{customer.sanctionsScreening}</span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--foreground-muted)] uppercase font-mono block">Assigned Compliance Officer</span>
                <span className="font-semibold text-indigo-400">{customer.assignedOfficer}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Linked Wallets, Risk Progression & Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Linked Wallets & Accounts */}
          <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[var(--foreground-muted)] uppercase flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-indigo-400" />
                Linked Accounts &amp; MFS Wallets ({customer.linkedAccounts.length})
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">Multi-Rail Integrated</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              {customer.linkedAccounts.map((acc) => (
                <div key={acc.code} className="p-3.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-sans font-bold text-[var(--foreground)]">{acc.type}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      acc.status === 'ON HOLD'
                        ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                        : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {acc.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--foreground-muted)]">{acc.code} &bull; {acc.phone}</div>
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--card-border)]/50">
                    <span className="text-[10px] text-[var(--foreground-muted)]">Current Balance:</span>
                    <span className="font-bold text-[var(--foreground)]">{acc.balance}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Risk Timeline */}
          <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
            <span className="text-xs font-mono font-bold text-[var(--foreground-muted)] uppercase flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              Chronological Risk Progression
            </span>

            <div className="space-y-3 relative before:absolute before:inset-0 before:left-2.5 before:w-0.5 before:bg-[var(--card-border)]">
              {customer.riskTimeline.map((item, idx) => (
                <div key={idx} className="relative pl-7 space-y-1 text-xs">
                  <span className={`absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--card-bg)] ${
                    item.risk > 80 ? 'bg-red-500' : item.risk > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`} />
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-[var(--foreground)] font-sans">{item.event}</span>
                    <span className="text-[10px] text-[var(--foreground-muted)]">{item.date}</span>
                  </div>
                  <p className="text-[11px] text-[var(--foreground-muted)] leading-relaxed font-sans">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Compliance Notes */}
          <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
            <span className="text-xs font-mono font-bold text-[var(--foreground-muted)] uppercase flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-400" />
              Compliance Notes &amp; Investigator Log ({notes.length})
            </span>

            <div className="space-y-3">
              {notes.map((n) => (
                <div key={n.id} className="p-3.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] space-y-1 text-xs">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[var(--foreground-muted)]">
                    <span className="font-bold text-[var(--foreground)] font-sans">{n.author}</span>
                    <span>{n.date}</span>
                  </div>
                  <p className="text-slate-300 font-sans leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder="Add compliance note to customer audit file..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] text-xs text-[var(--foreground)] focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
              <button
                type="submit"
                disabled={!newNoteText.trim()}
                className="px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}