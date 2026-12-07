'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  UserCheck,
  Search,
  Filter,
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
  Layers,
  Phone,
  CreditCard,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react';

interface CustomerRecord {
  id: string;
  name: string;
  nid: string;
  phone: string;
  walletsCount: number;
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskScore: number;
  kycTier: string;
  monthlyVolume: string;
  lastActive: string;
}

const mockCustomers: CustomerRecord[] = [
  {
    id: 'CUST-84910',
    name: 'Tanvir Hossain',
    nid: '1992-2692-4410-00129',
    phone: '+880 1712-998811',
    walletsCount: 4,
    riskRating: 'CRITICAL',
    riskScore: 88,
    kycTier: 'Tier 2 (Enhanced)',
    monthlyVolume: '৳ 1,420,000',
    lastActive: '5 mins ago',
  },
  {
    id: 'CUST-72109',
    name: 'Nasrin Sultana',
    nid: '1987-1902-3312-88210',
    phone: '+880 1823-441199',
    walletsCount: 2,
    riskRating: 'HIGH',
    riskScore: 74,
    kycTier: 'Tier 3 (Biometric Verified)',
    monthlyVolume: '৳ 640,000',
    lastActive: '18 mins ago',
  },
  {
    id: 'CUST-39014',
    name: 'Kazi Farhan Ahmed',
    nid: '1995-8821-0021-99411',
    phone: '+880 1911-223344',
    walletsCount: 1,
    riskRating: 'LOW',
    riskScore: 12,
    kycTier: 'Tier 1 (Basic)',
    monthlyVolume: '৳ 35,000',
    lastActive: '2 hours ago',
  },
  {
    id: 'CUST-99212',
    name: 'Mehedi Hasan',
    nid: '1990-4412-8871-33219',
    phone: '+880 1622-778899',
    walletsCount: 3,
    riskRating: 'MEDIUM',
    riskScore: 48,
    kycTier: 'Tier 2 (Enhanced)',
    monthlyVolume: '৳ 180,000',
    lastActive: '1 day ago',
  },
  {
    id: 'CUST-55102',
    name: 'Anika Tabassum',
    nid: '1998-3312-5501-88410',
    phone: '+880 1511-990011',
    walletsCount: 2,
    riskRating: 'LOW',
    riskScore: 8,
    kycTier: 'Tier 3 (Biometric Verified)',
    monthlyVolume: '৳ 45,000',
    lastActive: '3 hours ago',
  },
];

export default function CustomersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');

  const filtered = mockCustomers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.nid.includes(searchTerm) ||
      c.phone.includes(searchTerm);
    const matchesRisk = riskFilter === 'ALL' || c.riskRating === riskFilter;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              CUSTOMER 360° INTELLIGENCE
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              Enterprise Entity CRM
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-[var(--accent-primary)]" />
            <span>Customer 360° Repository</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[var(--surface-hover)] border border-[var(--card-border)] text-[var(--foreground)]">
              {mockCustomers.length} Verified Profiles
            </span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Unified customer identities across linked bank accounts, MFS wallets, KYC tiers &amp; risk histories
          </p>
        </div>

        <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] hover:opacity-90 text-white shadow-xs transition-opacity cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Manual KYC Ingestion</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        {/* Search Input */}
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-4 h-4 text-[var(--foreground-muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by customer name, NID, phone, or customer ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] text-[var(--foreground)] text-xs focus:outline-hidden focus:border-[var(--accent-primary)]"
          />
        </div>

        {/* Risk Level Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          <span className="text-[var(--foreground-muted)] font-bold text-[10px] uppercase font-mono mr-1">Risk:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setRiskFilter(lvl)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                riskFilter === lvl
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--surface-hover)] text-[var(--foreground-muted)] border-[var(--card-border)] hover:text-[var(--foreground)]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-2xl border border-[var(--card-border)] obsidian-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-hover)] text-[var(--foreground-muted)] uppercase font-semibold text-[10px] tracking-wider border-b border-[var(--card-border)]">
              <tr>
                <th className="py-3 px-4">Customer ID</th>
                <th className="py-3 px-4">Full Legal Name</th>
                <th className="py-3 px-4">NID / Smart ID</th>
                <th className="py-3 px-4">Phone / Primary Contact</th>
                <th className="py-3 px-4">KYC Tier</th>
                <th className="py-3 px-4">Linked Wallets</th>
                <th className="py-3 px-4">30d Volume</th>
                <th className="py-3 px-4">Risk Rating</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]/50 font-mono-tabular">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[var(--accent-primary)]">
                    <Link href={`/intelligence/customers/${c.id}`} className="hover:underline">
                      {c.id}
                    </Link>
                  </td>
                  <td className="py-3 px-4 font-sans font-semibold text-[var(--foreground)]">
                    {c.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--foreground-muted)]">
                    {c.nid}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--foreground)]">
                    {c.phone}
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {c.kycTier}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-[var(--foreground)]">{c.walletsCount}</span> accounts
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-[var(--foreground)]">
                    {c.monthlyVolume}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        c.riskRating === 'CRITICAL'
                          ? 'bg-red-500/15 text-red-400 border-red-500/30'
                          : c.riskRating === 'HIGH'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : c.riskRating === 'MEDIUM'
                          ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      {c.riskRating} ({c.riskScore}%)
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/intelligence/customers/${c.id}`}
                      className="inline-flex items-center gap-1 text-[var(--accent-primary)] font-bold hover:underline"
                    >
                      <span>View 360°</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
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