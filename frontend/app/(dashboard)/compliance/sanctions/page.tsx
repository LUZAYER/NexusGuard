'use client';

import React, { useState } from 'react';
import {
  Search,
  ShieldAlert,
  ShieldCheck,
  Filter,
  CheckCircle,
  AlertTriangle,
  Globe,
  FileText,
  Clock,
  Eye,
  Lock,
  Layers,
  ChevronRight,
  UserCheck,
} from 'lucide-react';

interface MatchItem {
  id: string;
  queryName: string;
  matchedName: string;
  listSource: string;
  matchScore: number;
  category: 'SANCTIONS' | 'PEP' | 'ADVERSE_MEDIA';
  country: string;
  status: 'PENDING_REVIEW' | 'CONFIRMED_TRUE_MATCH' | 'FALSE_POSITIVE_DISMISSED';
  details: string;
}

const initialMatches: MatchItem[] = [
  {
    id: 'SANCT-901',
    queryName: 'Tariq Al-Mansoor',
    matchedName: 'Tariq Mansoor Al-Kuwaiti',
    listSource: 'UN Security Council 1267 Committee',
    matchScore: 94.2,
    category: 'SANCTIONS',
    country: 'Kuwait / Yemen',
    status: 'CONFIRMED_TRUE_MATCH',
    details: 'Asset freeze order active under UNSCR 2216. All correspondent accounts must be halted.',
  },
  {
    id: 'SANCT-902',
    queryName: 'Md. Shahidul Islam',
    matchedName: 'Shahidul Islam (Former MP / Politician)',
    listSource: 'Bangladesh Bank BFIU Circular 18/2025',
    matchScore: 89.5,
    category: 'PEP',
    country: 'Bangladesh',
    status: 'PENDING_REVIEW',
    details: 'Domestic Politically Exposed Person (Tier 1). Enhanced Due Diligence (EDD) mandatory.',
  },
  {
    id: 'SANCT-903',
    queryName: 'Alexander Voronov',
    matchedName: 'Aleksandr Voronov',
    listSource: 'US OFAC SDN List',
    matchScore: 91.8,
    category: 'SANCTIONS',
    country: 'Russian Federation',
    status: 'CONFIRMED_TRUE_MATCH',
    details: 'Sectoral Sanctions Identification (SSI). Secondary sanctions liability for transaction enablers.',
  },
  {
    id: 'SANCT-904',
    queryName: 'Kamal Uddin Ahmed',
    matchedName: 'Kamal Ahmed (Dhaka Construction Consortium)',
    listSource: 'Global Adverse Media Index',
    matchScore: 78.4,
    category: 'ADVERSE_MEDIA',
    country: 'Bangladesh',
    status: 'FALSE_POSITIVE_DISMISSED',
    details: 'Discharged of all allegations by High Court Division. False positive adjudicated by MLRO.',
  },
];

export default function SanctionsScreeningPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedList, setSelectedList] = useState('ALL');
  const [matches, setMatches] = useState<MatchItem[]>(initialMatches);
  const [adjudicatingId, setAdjudicatingId] = useState<string | null>(null);
  const [justificationNote, setJustificationNote] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Simulate instant screening check
    const newHit: MatchItem = {
      id: `SANCT-${Math.floor(1000 + Math.random() * 9000)}`,
      queryName: searchQuery,
      matchedName: `${searchQuery} (Exact / Phonetic Variant)`,
      listSource: 'BFIU & Global PEP Consortium',
      matchScore: 92.5,
      category: 'PEP',
      country: 'Bangladesh',
      status: 'PENDING_REVIEW',
      details: 'Instant screening result generated via Jaro-Winkler phonetic similarity engine.',
    };
    setMatches([newHit, ...matches]);
    setSearchQuery('');
  };

  const handleAdjudicate = (id: string, newStatus: 'CONFIRMED_TRUE_MATCH' | 'FALSE_POSITIVE_DISMISSED') => {
    setMatches(
      matches.map((m) =>
        m.id === id ? { ...m, status: newStatus } : m
      )
    );
    setAdjudicatingId(null);
    setJustificationNote('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              SANCTIONS &amp; PEP SURVEILLANCE
            </span>
            <span className="text-[10px] font-mono text-[var(--foreground-muted)]">
              Continuous Watchlist Ingestion
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight flex items-center gap-2">
            <Globe className="w-6 h-6 text-[var(--accent-primary)]" />
            <span>Sanctions, PEP &amp; Adverse Media Hub</span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Real-time screening against UN Security Council, US OFAC, UK HMT, EU Sanctions &amp; Bangladesh Bank BFIU Circulars
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            6 Global Lists Active &bull; 412,980 Entities Synced
          </span>
        </div>
      </div>

      {/* Real-time Screening Form */}
      <div className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] obsidian-card space-y-4">
        <span className="text-xs font-mono font-bold text-[var(--foreground-muted)] uppercase">
          Live Individual / Entity Screening
        </span>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--foreground-muted)] absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Enter name, alias, company name, or National ID (supports Bengali transliteration)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--card-border)] text-xs text-[var(--foreground)] focus:outline-hidden focus:border-[var(--accent-primary)]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Screen Entity</span>
          </button>
        </form>
      </div>

      {/* Watchlist Match Queue */}
      <div className="rounded-2xl border border-[var(--card-border)] obsidian-card overflow-hidden">
        <div className="p-4 border-b border-[var(--card-border)] bg-[var(--surface-hover)] flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--foreground)] font-mono uppercase text-[10px]">
            Watchlist Hits &amp; False-Positive Resolution Queue ({matches.length})
          </span>
          <span className="text-[10px] text-[var(--foreground-muted)] font-mono">
            Phonetic Algorithm: Jaro-Winkler + Soundex
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-hover)] text-[var(--foreground-muted)] uppercase font-semibold text-[10px] tracking-wider border-b border-[var(--card-border)]">
              <tr>
                <th className="py-3 px-4">Hit ID</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4">Matched Watchlist Entity</th>
                <th className="py-3 px-4">List Origin</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Match %</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-4 text-right">Adjudication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]/50 font-mono-tabular">
              {matches.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[var(--accent-primary)]">
                    {item.id}
                  </td>
                  <td className="py-3 px-4 font-sans font-semibold text-[var(--foreground)]">
                    {item.queryName}
                  </td>
                  <td className="py-3 px-4 font-sans font-medium text-slate-200">
                    <div>{item.matchedName}</div>
                    <div className="text-[10px] text-[var(--foreground-muted)] font-mono">{item.country}</div>
                  </td>
                  <td className="py-3 px-4 font-sans text-xs text-[var(--foreground-muted)]">
                    {item.listSource}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      item.category === 'SANCTIONS'
                        ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                        : item.category === 'PEP'
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                    }`}>
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={item.matchScore > 90 ? 'text-red-400' : 'text-amber-400'}>
                      {item.matchScore}%
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      item.status === 'CONFIRMED_TRUE_MATCH'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : item.status === 'FALSE_POSITIVE_DISMISSED'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                    }`}>
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {item.status === 'PENDING_REVIEW' ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleAdjudicate(item.id, 'CONFIRMED_TRUE_MATCH')}
                          className="px-2 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold cursor-pointer"
                        >
                          Confirm Match
                        </button>
                        <button
                          onClick={() => handleAdjudicate(item.id, 'FALSE_POSITIVE_DISMISSED')}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold border border-slate-700 cursor-pointer"
                        >
                          Dismiss (FP)
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] font-mono text-[var(--foreground-muted)]">Adjudicated</span>
                    )}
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