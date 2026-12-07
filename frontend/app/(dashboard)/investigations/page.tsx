'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FileSearch,
  GitBranch,
  Lock,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  createCase,
  downloadReportPDF,
  generateAIReport,
  getNetworkEntity,
  getTransaction,
  getTransactions,
} from '@/lib/api';
import { NetworkGraph, GraphEdge, GraphNode } from '@/components/network/NetworkGraph';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { RiskScoreBar } from '@/components/ui/RiskScoreBar';
import { EvidenceCard } from '@/components/ui/EvidenceCard';
import { formatBDT, formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

function AIInvestigationWorkspaceContent() {
  const searchParams = useSearchParams();
  const initialTxn = searchParams.get('txn') || 'TXN-982173';
  const { hasPermission } = useAuth();

  const [selectedCode, setSelectedCode] = useState<string>(initialTxn);
  const [searchInput, setSearchInput] = useState<string>(initialTxn);
  const [recentHighRisk, setRecentHighRisk] = useState<any[]>([]);
  const [txData, setTxData] = useState<any | null>(null);
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[]; indicators: string[] }>({
    nodes: [],
    edges: [],
    indicators: [],
  });
  const [hopDepth, setHopDepth] = useState<number>(2);
  const [selectedGraphEntity, setSelectedGraphEntity] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<any | null>(null);
  const [loadingTx, setLoadingTx] = useState<boolean>(true);
  const [generatingAi, setGeneratingAi] = useState<boolean>(false);
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const [creatingCase, setCreatingCase] = useState<boolean>(false);

  // Load recent priority queue for left/top quick-switching
  useEffect(() => {
    getTransactions({ risk_level: 'critical', limit: 8 })
      .then((res) => {
        if (res?.items?.length) setRecentHighRisk(res.items);
      })
      .catch(() => {});
  }, []);

  // Load transaction + network topology whenever selectedCode or hopDepth changes
  useEffect(() => {
    let cancelled = false;
    setLoadingTx(true);
    setActionStatus(null);

    getTransaction(selectedCode)
      .then(async (tx) => {
        if (cancelled) return;
        setTxData(tx);
        setAiReport(tx?.ai_report || null);
        const targetEntity = tx?.wallet_code || tx?.sender_wallet || tx?.customer_code || 'WAL-5512';
        setSelectedGraphEntity(targetEntity);
        try {
          const net = await getNetworkEntity(targetEntity, hopDepth);
          if (!cancelled && net) {
            setGraphData({
              nodes: net.nodes || [],
              edges: net.edges || [],
              indicators: net.indicators || [],
            });
          }
        } catch {
          // NetworkGraph renders default topology gracefully if entity graph has sparse hops
        }
      })
      .catch(() => {
        if (!cancelled) setTxData(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingTx(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCode, hopDepth]);

  const handleLoadTxn = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSelectedCode(searchInput.trim().toUpperCase());
    }
  };

  const handleSynthesizeEvidence = async () => {
    if (!selectedCode) return;
    setGeneratingAi(true);
    try {
      const rep = await generateAIReport(selectedCode);
      setAiReport(rep);
      setActionStatus('AI forensic narrative generated and attached to session evidence.');
    } catch {
      setActionStatus('AI synthesis failed or model endpoint is busy.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleEscalateCase = async () => {
    if (!txData) return;
    setCreatingCase(true);
    try {
      const res = await createCase({
        title: `Investigation: ${selectedCode} (${txData.customer_name || txData.customer_code || 'Entity'})`,
        priority: activeScore >= 80 ? 'critical' : 'high',
        customer_id: txData.customer_id,
        wallet_id: txData.wallet_id,
        transaction_id: txData.id,
        initial_note:
          aiReport?.narrative ||
          aiReport?.executive_summary ||
          `Escalated from AI Investigation Workspace for ${selectedCode}. Overall Risk: ${activeScore.toFixed(1)}.`,
      });
      setActionStatus(`Case ${res?.code || res?.case_code || res?.id || 'opened'} created in Maker-Checker queue.`);
    } catch {
      setActionStatus('Unable to open case (verify analyst permissions or check existing case).');
    } finally {
      setCreatingCase(false);
    }
  };

  const evidenceList: any[] = txData?.evidence || txData?.reason_codes || [];
  const activeScore = txData?.overall_risk ?? txData?.risk_score ?? 0;

  return (
    <div className="space-y-5 pb-10">
      {/* Top Investigation Bar */}
      <div className="surface-card rounded-[14px] p-4 md:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] bg-[#38D9A9]/12 border border-[#38D9A9]/28 text-[10px] font-mono font-semibold text-[#38D9A9]">
              <FileSearch className="w-3 h-3" />
              THREE-PANEL FORENSIC WORKSPACE
            </span>
            <span className="text-[11px] font-mono text-[var(--foreground-muted)]">
              Entity Context · Graph Canvas · AI Synthesis
            </span>
          </div>
          <h1 className="text-lg md:text-xl font-semibold text-[var(--foreground)] tracking-tight">
            AI Investigation Workspace — <span className="font-mono text-[#38D9A9]">{selectedCode}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleLoadTxn} className="flex items-center gap-1.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--foreground-muted)]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="TXN-982173..."
                className="h-9 pl-8 pr-3 rounded-[9px] bg-[#0D1118] border border-[var(--card-border)] text-xs font-mono text-[var(--foreground)] w-40 focus:outline-none focus:border-[#38D9A9]"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-3 rounded-[9px] bg-[#121923] border border-[var(--card-border)] text-xs font-medium text-[var(--foreground)] hover:border-[#38D9A9]/40 cursor-pointer"
            >
              Load
            </button>
          </form>

          <select
            aria-label="Select priority transaction"
            value={selectedCode}
            onChange={(e) => {
              setSelectedCode(e.target.value);
              setSearchInput(e.target.value);
            }}
            className="h-9 px-3 rounded-[9px] bg-[#0D1118] border border-[var(--card-border)] text-xs font-mono text-[var(--foreground)] cursor-pointer"
          >
            <option value="TXN-982173">TXN-982173 (Hero ATO)</option>
            {recentHighRisk
              .filter((t) => (t.code || t.transaction_code) !== 'TXN-982173')
              .map((t) => {
                const c = t.code || t.transaction_code;
                return (
                  <option key={c} value={c}>
                    {c} · Risk {(t.risk_score ?? 0).toFixed(0)}
                  </option>
                );
              })}
          </select>

          <button
            type="button"
            onClick={handleSynthesizeEvidence}
            disabled={generatingAi || !txData}
            className="h-9 px-3.5 rounded-[9px] bg-[#38D9A9] text-[#07130F] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {generatingAi ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {aiReport ? 'Regenerate AI Synthesis' : 'Run AI Synthesis'}
          </button>

          {txData && (
            <button
              type="button"
              onClick={() => downloadReportPDF(selectedCode)}
              className="h-9 px-3 rounded-[9px] bg-[#121923] border border-[var(--card-border)] text-xs font-medium text-[var(--foreground)] hover:border-[#45BFE8]/40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#45BFE8]" />
              PDF
            </button>
          )}
        </div>
      </div>

      {actionStatus && (
        <div className="rounded-[10px] border border-[#38D9A9]/30 bg-[#38D9A9]/10 px-4 py-2.5 text-xs text-[#38D9A9] flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {actionStatus}
          </span>
          <Link href="/investigations/cases" className="font-semibold underline">
            View Case Queue
          </Link>
        </div>
      )}

      {/* Three-Panel Investigation Canvas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Entity, Customer & Device Intelligence (3 cols) */}
        <div className="xl:col-span-3 space-y-4">
          <div className="surface-card rounded-[14px] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#45BFE8]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
                  Entity Intelligence
                </h2>
              </div>
              {txData && <RiskBadge level={txData.risk_level || 'low'} score={activeScore} />}
            </div>

            {loadingTx ? (
              <div className="space-y-3 py-4">
                <div className="h-5 w-2/3 rounded masterclass-shimmer" />
                <div className="h-12 w-full rounded masterclass-shimmer" />
                <div className="h-24 w-full rounded masterclass-shimmer" />
              </div>
            ) : !txData ? (
              <div className="py-8 text-center text-xs text-[var(--foreground-muted)]">
                Transaction <span className="font-mono">{selectedCode}</span> could not be resolved.
              </div>
            ) : (
              <>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-[10px] bg-[#0D1118] border border-[var(--card-border)] space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[var(--foreground-muted)]">Subject</span>
                      <span className="font-semibold text-[var(--foreground)]">
                        {txData.customer_name || 'Verified Account'}
                      </span>
                    </div>
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-[var(--foreground-muted)]">Customer ID</span>
                      <Link
                        href={`/intelligence/customers/${txData.customer_code || ''}`}
                        className="text-[#45BFE8] hover:underline"
                      >
                        {txData.customer_code || 'N/A'}
                      </Link>
                    </div>
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-[var(--foreground-muted)]">Amount</span>
                      <span className="font-semibold text-[var(--foreground)] tabular-nums">
                        {formatBDT(txData.amount || txData.amount_bdt || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 font-mono text-[11px]">
                      <span className="text-[var(--foreground-muted)] shrink-0">Timestamp</span>
                      <span className="text-[var(--foreground)] text-right truncate">{formatDate(txData.occurred_at)}</span>
                    </div>
                  </div>

                  {/* Multi-engine scores */}
                  <div className="p-3 rounded-[10px] bg-[#0D1118] border border-[var(--card-border)] space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--foreground)]">
                      <Cpu className="w-3.5 h-3.5 text-[#38D9A9]" />
                      Ensemble Score Decomposition
                    </div>
                    <RiskScoreBar score={activeScore} size="sm" />
                    <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                      <div className="p-2 rounded-[7px] bg-[#121923] border border-[var(--card-border)]">
                        <span className="text-[var(--foreground-muted)] block">Txn ML</span>
                        <span className="font-semibold text-[var(--foreground)] tabular-nums">
                          {(txData.transaction_risk ?? activeScore).toFixed(1)}
                        </span>
                      </div>
                      <div className="p-2 rounded-[7px] bg-[#121923] border border-[var(--card-border)]">
                        <span className="text-[var(--foreground-muted)] block">Isolation</span>
                        <span className="font-semibold text-[var(--foreground)] tabular-nums">
                          {(txData.behavior_risk ?? 0).toFixed(1)}
                        </span>
                      </div>
                      <div className="p-2 rounded-[7px] bg-[#121923] border border-[var(--card-border)]">
                        <span className="text-[var(--foreground-muted)] block">WalletGuard</span>
                        <span className="font-semibold text-[var(--foreground)] tabular-nums">
                          {(txData.ato_risk ?? 0).toFixed(1)}
                        </span>
                      </div>
                      <div className="p-2 rounded-[7px] bg-[#121923] border border-[var(--card-border)]">
                        <span className="text-[var(--foreground-muted)] block">Graph Risk</span>
                        <span className="font-semibold text-[var(--foreground)] tabular-nums">
                          {(txData.network_risk ?? 0).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Device & ATO Telemetry */}
                  <div className="p-3 rounded-[10px] bg-[#0D1118] border border-[var(--card-border)] space-y-1.5 text-[11px]">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--foreground)]">
                      <Smartphone className="w-3.5 h-3.5 text-[#E3B341]" />
                      Device &amp; Wallet Channel
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-[var(--foreground-muted)]">Sender</span>
                      <span className="text-[var(--foreground)]">{txData.wallet_code || txData.sender_wallet || '-'}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-[var(--foreground-muted)]">Recipient</span>
                      <span className="text-[var(--foreground)]">{txData.recipient_wallet_code || txData.receiver_wallet || '-'}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-[var(--foreground-muted)]">Device</span>
                      <span className="text-[#E3B341]">{txData.device_code || txData.device_id || 'DEV-8821'}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/monitoring/transactions/${selectedCode}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#0D1118] border border-[var(--card-border)] text-xs font-medium text-[var(--foreground)] hover:border-[#38D9A9]/40 transition-colors"
                >
                  Open Full Transaction Record
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* CENTER PANEL: Interactive Graph Canvas & Pathways (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="surface-card rounded-[14px] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-[#38D9A9]" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
                    Relationship Graph &amp; Pathways
                  </h2>
                  <p className="text-[11px] font-mono text-[var(--foreground-muted)]">
                    Center: {selectedGraphEntity || 'WAL-5512'} · {hopDepth}-Hop Subgraph
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-[#0D1118] p-1 rounded-[9px] border border-[var(--card-border)]">
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setHopDepth(d)}
                    className={`px-2.5 py-1 rounded-[7px] text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                      hopDepth === d
                        ? 'bg-[#38D9A9] text-[#07130F]'
                        : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {d}H
                  </button>
                ))}
              </div>
            </div>

            <NetworkGraph
              initialNodes={graphData.nodes.length > 0 ? graphData.nodes : undefined}
              initialEdges={graphData.edges.length > 0 ? graphData.edges : undefined}
              centerEntity={selectedGraphEntity || 'WAL-5512'}
              indicators={graphData.indicators}
              hideInspector={true}
              onSelectEntity={(code) => setSelectedGraphEntity(code)}
            />

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-[var(--foreground-muted)] font-mono text-[11px]">
                Click any node to inspect links or pivot subgraph.
              </span>
              <Link
                href={`/intelligence/network?target=${encodeURIComponent(selectedGraphEntity || 'WAL-5512')}`}
                className="text-xs font-semibold text-[#45BFE8] hover:underline inline-flex items-center gap-1"
              >
                Expand in Graph Forensics
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: AI Evidence Synthesis & Authorization (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="surface-card rounded-[14px] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#38D9A9]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
                  AI Evidence Synthesis
                </h2>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#45BFE8]/12 border border-[#45BFE8]/25 text-[#45BFE8]">
                Advisory Only
              </span>
            </div>

            {aiReport ? (
              <div className="p-3.5 rounded-[10px] bg-[#0D1118] border border-[#38D9A9]/25 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[#38D9A9]">
                    Recommended Disposition: {aiReport.recommended_action || 'HOLD_FOR_REVIEW'}
                  </span>
                </div>
                <p className="text-[var(--foreground)] leading-relaxed whitespace-pre-line">
                  {aiReport.narrative ||
                    aiReport.executive_summary ||
                    aiReport.summary ||
                    'Forensic synthesis completed across LightGBM, Isolation Forest, and graph centrality indicators.'}
                </p>
                {aiReport.bn_summary && (
                  <p className="text-[11px] text-[var(--foreground-muted)] pt-2 border-t border-[var(--card-border)] leading-relaxed">
                    {aiReport.bn_summary}
                  </p>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-[10px] bg-[#0D1118] border border-[var(--card-border)] text-center space-y-2.5">
                <p className="text-xs text-[var(--foreground-muted)]">
                  No AI dossier synthesized for this session yet. Click below to run structured evidence synthesis on the ML &amp; graph signals.
                </p>
                <button
                  type="button"
                  onClick={handleSynthesizeEvidence}
                  disabled={generatingAi || !txData}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-[#38D9A9] text-[#07130F] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Forensic Dossier
                </button>
              </div>
            )}

            {/* Evidence Cards */}
            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
                Triggered Reason Codes ({evidenceList.length})
              </h3>
              {evidenceList.length === 0 ? (
                <div className="p-3 rounded-[10px] bg-[#0D1118] border border-[var(--card-border)] text-xs text-[var(--foreground-muted)]">
                  No elevated forensic reason codes flagged on this transaction.
                </div>
              ) : (
                evidenceList.map((ev: any, idx: number) => (
                  <EvidenceCard key={ev.code || idx} evidence={ev} />
                ))
              )}
            </div>

            {/* Human-in-the-Loop Governance Controls */}
            <div className="pt-3 border-t border-[var(--card-border)] space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--foreground)] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#E3B341]" />
                  Human Authorization Gate
                </span>
                <span className="font-mono text-[10px] text-[var(--foreground-muted)]">
                  Maker-Checker Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleEscalateCase}
                  disabled={creatingCase || !txData}
                  className="px-3 py-2 rounded-[9px] bg-[#E5534B]/15 border border-[#E5534B]/35 text-xs font-semibold text-[#F47067] hover:bg-[#E5534B]/25 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  {creatingCase ? 'Escalating...' : 'Open Formal Case'}
                </button>

                <Link
                  href="/investigations/cases"
                  className="px-3 py-2 rounded-[9px] bg-[#121923] border border-[var(--card-border)] text-xs font-medium text-[var(--foreground)] hover:border-[#38D9A9]/40 transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#38D9A9]" />
                  Review Queue
                </Link>
              </div>
              {!hasPermission('cases:write') && (
                <p className="text-[10px] font-mono text-[var(--foreground-muted)] flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-[#E3B341]" />
                  Read-only role: formal status changes require Case Analyst or MLRO clearance.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AIInvestigationWorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs font-mono text-[var(--foreground-muted)]">
          Initializing 3-Panel AI Investigation Workspace...
        </div>
      }
    >
      <AIInvestigationWorkspaceContent />
    </Suspense>
  );
}
