"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, ExternalLink, Search } from "lucide-react";
import {
  createCase,
  downloadReportPDF,
  generateAIReport,
  getNetworkEntity,
  getTransaction,
  getTransactions,
} from "@/lib/api";
import { NetworkGraph, GraphEdge, GraphNode } from "@/components/network/NetworkGraph";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { RiskScoreBar } from "@/components/ui/RiskScoreBar";
import { EvidenceCard } from "@/components/ui/EvidenceCard";
import { CiteText, scrollAndHighlightCitation } from "@/components/ui/CitationChip";
import { MakerCheckerStepper } from "@/components/ui/MakerCheckerStepper";
import { formatBDT, formatDate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

function AIInvestigationWorkspaceContent() {
  const searchParams = useSearchParams();
  const initialTxn = searchParams.get("txn") || "TXN-982173";
  const { hasPermission, user } = useAuth();

  const [selectedCode, setSelectedCode] = useState<string>(initialTxn);
  const [searchInput, setSearchInput] = useState<string>(initialTxn);
  const [recentHighRisk, setRecentHighRisk] = useState<any[]>([]);
  const [txData, setTxData] = useState<any | null>(null);
  const [graphData, setGraphData] = useState<{
    nodes: GraphNode[];
    edges: GraphEdge[];
    indicators: string[];
  }>({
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
  const [authorized, setAuthorized] = useState<boolean>(false);

  useEffect(() => {
    getTransactions({ risk_level: "critical", limit: 10 })
      .then((res) => {
        if (res?.items?.length) setRecentHighRisk(res.items);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingTx(true);
    setActionStatus(null);
    setAuthorized(false);

    getTransaction(selectedCode)
      .then((tx) => {
        if (cancelled) return;
        setTxData(tx);
        setAiReport(tx?.ai_report || null);
        setLoadingTx(false);
        const targetEntity =
          tx?.wallet_code || tx?.sender_wallet || tx?.customer_code || "WAL-5512";
        setSelectedGraphEntity(targetEntity);
        getNetworkEntity(targetEntity, hopDepth)
          .then((net) => {
            if (!cancelled && net) {
              setGraphData({
                nodes: net.nodes || [],
                edges: net.edges || [],
                indicators: net.indicators || [],
              });
            }
          })
          .catch(() => {
            // NetworkGraph renders default topology gracefully if entity graph has sparse hops
          });
      })
      .catch(() => {
        if (!cancelled) {
          setTxData(null);
          setLoadingTx(false);
        }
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
      setAiReport(rep?.report || rep);
      setActionStatus("Advisory synthesis updated and linked to evidence markers.");
    } catch {
      setActionStatus("AI synthesis failed or model endpoint is busy.");
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleEscalateCase = async () => {
    if (!txData) return;
    setCreatingCase(true);
    try {
      const res = await createCase({
        title: `Investigation: ${selectedCode} (${txData.customer_name || txData.customer_code || "Entity"})`,
        priority: activeScore >= 80 ? "critical" : "high",
        customer_id: txData.customer_id,
        wallet_id: txData.wallet_id,
        transaction_id: txData.id,
        initial_note:
          aiReport?.narrative ||
          aiReport?.executive_summary ||
          `Escalated from Investigation Workspace for ${selectedCode}. Overall Risk: ${activeScore.toFixed(1)}.`,
      });
      setActionStatus(
        `Case ${res?.code || res?.case_code || res?.id || "opened"} added to Maker-Checker queue.`
      );
    } catch {
      setActionStatus(
        "Unable to open case (verify analyst permissions or check existing case)."
      );
    } finally {
      setCreatingCase(false);
    }
  };

  const evidenceList: any[] = txData?.evidence || txData?.reason_codes || [];
  const activeScore = txData?.overall_risk ?? txData?.risk_score ?? 0;

  const queueItems = [
    {
      code: "TXN-982173",
      customer: "Arif Hossain",
      amount: 18700,
      risk: 94.3,
      level: "critical",
    },
    ...recentHighRisk
      .filter((t) => (t.code || t.transaction_code) !== "TXN-982173")
      .map((t) => ({
        code: t.code || t.transaction_code,
        customer: t.customer_name || t.customer_code || "Subject",
        amount: Number(t.amount ?? t.amount_bdt ?? 0),
        risk: Number(t.risk_score ?? t.overall_risk ?? 0),
        level: t.risk_level || "high",
      })),
  ];

  const handleCite = (code: string) => {
    // Map [S1]/[S2]/[G3] or [E1] cleanly to matching evidence / graph panels
    scrollAndHighlightCitation(code);
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header Bar */}
      <div className="border-b border-[var(--rule)] pb-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            <span>THREE-PANE CASE WORKSPACE</span>
            <span>·</span>
            <span>QUEUE / EVIDENCE &amp; GRAPH / DOSSIER</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Case File — <span className="font-mono text-[var(--brass-text)]">{selectedCode}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleLoadTxn} className="flex items-center gap-1.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--foreground-muted)]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="TXN-982173..."
                className="h-8 pl-8 pr-2.5 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] text-xs font-mono w-40"
              />
            </div>
            <button
              type="submit"
              className="h-8 px-3 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] font-mono text-xs hover:border-[var(--brass)] cursor-pointer"
            >
              Load
            </button>
          </form>

          <button
            type="button"
            onClick={handleSynthesizeEvidence}
            disabled={generatingAi || !txData}
            className="h-8 px-3.5 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {generatingAi
              ? "Synthesizing..."
              : aiReport
                ? "Regenerate Dossier"
                : "Run AI Synthesis"}
          </button>

          {txData && (
            <button
              type="button"
              onClick={() => downloadReportPDF(selectedCode)}
              className="h-8 px-3 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] font-mono text-xs hover:border-[var(--brass)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PDF
            </button>
          )}
        </div>
      </div>

      {actionStatus && (
        <div className="rounded-lg border border-[var(--verdigris)] bg-[var(--card-bg)] px-4 py-2 font-mono text-xs text-[var(--verdigris-text)] flex items-center justify-between">
          <span>✓ {actionStatus}</span>
          <Link href="/investigations/cases" className="underline">
            View Case Queue →
          </Link>
        </div>
      )}

      {/* Three-Pane Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANE: Priority Queue + Subject Metadata (3 cols) */}
        <div className="xl:col-span-3 space-y-4">
          <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg">
            <div className="px-3.5 py-2.5 border-b border-[var(--rule)] bg-[var(--background)] font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
              01 · Triage Queue ({queueItems.length})
            </div>
            <div className="divide-y divide-[var(--rule)] max-h-64 overflow-y-auto">
              {queueItems.map((item) => {
                const active = item.code === selectedCode;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setSelectedCode(item.code);
                      setSearchInput(item.code);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left transition-colors cursor-pointer border-l-2 ${
                      active
                        ? "bg-[var(--background)] border-l-[var(--brass)]"
                        : "border-l-transparent hover:bg-[var(--surface-hover)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--brass-text)]">
                        {item.code}
                      </span>
                      <span className="font-mono text-xs text-[var(--vermilion-text)] tabular-nums">
                        {item.risk.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5 text-xs text-[var(--foreground-muted)]">
                      <span className="truncate">{item.customer}</span>
                      <span className="font-mono tabular-nums">{formatBDT(item.amount)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2.5">
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                Subject &amp; Scores
              </span>
              {txData && <RiskBadge level={txData.risk_level || "low"} score={activeScore} />}
            </div>

            {loadingTx ? (
              <div className="space-y-2 py-3">
                <div className="h-4 w-2/3 editorial-placeholder" />
                <div className="h-10 w-full editorial-placeholder" />
              </div>
            ) : !txData ? (
              <p className="py-6 text-center font-mono text-xs text-[var(--foreground-muted)]">
                {selectedCode} could not be resolved.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--background)]">
                  <div className="px-3 py-2 flex justify-between">
                    <span className="text-[var(--foreground-muted)]">Subject</span>
                    <span className="font-medium">{txData.customer_name || "Account"}</span>
                  </div>
                  <div className="px-3 py-2 flex justify-between font-mono text-xs">
                    <span className="text-[var(--foreground-muted)]">Amount</span>
                    <span className="tabular-nums">
                      {formatBDT(txData.amount || txData.amount_bdt || 0)}
                    </span>
                  </div>
                  <div className="px-3 py-2 flex justify-between font-mono text-xs">
                    <span className="text-[var(--foreground-muted)]">Device</span>
                    <span className="text-[var(--brass-text)]">
                      {txData.device_code || txData.device_id || "DEV-8821"}
                    </span>
                  </div>
                  <div className="px-3 py-2 flex justify-between font-mono text-xs">
                    <span className="text-[var(--foreground-muted)]">Timestamp</span>
                    <span className="tabular-nums">{formatDate(txData.occurred_at)}</span>
                  </div>
                </div>

                <div
                  id="citation-S1"
                  data-citation-id="S1"
                  className="p-2.5 border border-[var(--rule)] bg-[var(--background)] rounded-lg space-y-2"
                >
                  <RiskScoreBar score={activeScore} size="sm" />
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
                    <div className="p-1.5 border border-[var(--rule)]">
                      <span className="text-[var(--foreground-muted)] block">Txn ML [S1]</span>
                      <span className="tabular-nums">
                        {(txData.transaction_risk ?? activeScore).toFixed(1)}
                      </span>
                    </div>
                    <div className="p-1.5 border border-[var(--rule)]" id="citation-S2" data-citation-id="S2">
                      <span className="text-[var(--foreground-muted)] block">WalletGuard [S2]</span>
                      <span className="tabular-nums">{(txData.ato_risk ?? 0).toFixed(1)}</span>
                    </div>
                    <div className="p-1.5 border border-[var(--rule)]">
                      <span className="text-[var(--foreground-muted)] block">Isolation</span>
                      <span className="tabular-nums">{(txData.behavior_risk ?? 0).toFixed(1)}</span>
                    </div>
                    <div className="p-1.5 border border-[var(--rule)]">
                      <span className="text-[var(--foreground-muted)] block">Graph</span>
                      <span className="tabular-nums">{(txData.network_risk ?? 0).toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CENTER PANE: Evidence Cards & Topology Graph (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          <div
            id="citation-G3"
            data-citation-id="G3"
            className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-2.5">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground)]">
                  02 · Network Graph &amp; Mule Pathways [G3]
                </h2>
                <p className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5">
                  Center: {selectedGraphEntity || "WAL-5512"} · {hopDepth}-Hop Subgraph
                </p>
              </div>
              <div className="flex items-center border border-[var(--rule)] rounded-lg">
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setHopDepth(d)}
                    className={`px-2.5 py-1 font-mono text-xs cursor-pointer ${
                      hopDepth === d
                        ? "bg-[var(--brass)] text-[var(--ink)] font-medium"
                        : "bg-[var(--background)] text-[var(--foreground-muted)]"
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
              centerEntity={selectedGraphEntity || "WAL-5512"}
              indicators={graphData.indicators}
              hideInspector={true}
              onSelectEntity={(code) => setSelectedGraphEntity(code)}
            />

            <div className="flex items-center justify-between pt-1 font-mono text-xs">
              <span className="text-[var(--foreground-muted)]">
                Select any node to pivot topology
              </span>
              <Link
                href={`/intelligence/network?target=${encodeURIComponent(selectedGraphEntity || "WAL-5512")}`}
                className="text-[var(--brass-text)] hover:underline inline-flex items-center gap-1"
              >
                Full Graph View <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
              Triggered Evidence Records ({evidenceList.length})
            </div>
            {evidenceList.length === 0 ? (
              <div className="p-4 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg font-mono text-xs text-[var(--foreground-muted)]">
                No elevated evidence codes flagged on {selectedCode}.
              </div>
            ) : (
              evidenceList.map((ev: any, idx: number) => (
                <EvidenceCard
                  key={ev.code || idx}
                  evidence={ev}
                  citationId={ev.code || `E${idx + 1}`}
                />
              ))
            )}
          </div>
        </div>

        {/* RIGHT PANE: AI Dossier + Maker-Checker + Actions (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2.5">
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground)]">
                03 · Advisory Dossier &amp; Disposition
              </span>
              <span className="font-mono text-xs px-1.5 py-0.5 border border-[var(--brass)] text-[var(--brass-text)] rounded-lg">
                CITATION-LINKED
              </span>
            </div>

            <div className="p-3.5 border border-[var(--rule)] bg-[var(--background)] rounded-lg space-y-2.5 text-xs leading-relaxed">
              <div className="font-mono text-xs uppercase text-[var(--brass-text)]">
                Disposition Recommendation:{" "}
                {aiReport?.recommended_action || "HOLD_FOR_4EYES_REVIEW"}
              </div>
              <p className="text-[var(--foreground)] whitespace-pre-line">
                <CiteText
                  text={
                    aiReport?.narrative ||
                    aiReport?.executive_summary ||
                    aiReport?.summary ||
                    `Event ${selectedCode} triggered elevated transaction risk against 30-day rolling baseline [S1], paired with an unseen hardware binding [S2] and downstream cycle linkage [G3].`
                  }
                  onCite={handleCite}
                />
              </p>
              {aiReport?.bn_summary && (
                <p className="font-bengali text-xs text-[var(--foreground-muted)] pt-2 border-t border-[var(--rule)]">
                  {aiReport.bn_summary}
                </p>
              )}
              <div className="pt-2 border-t border-[var(--rule)] font-mono text-xs text-[var(--foreground-muted)]">
                Click any bracket marker above to jump to its backing evidence.
              </div>
            </div>

            <MakerCheckerStepper
              vertical
              authorized={authorized}
              onAuthorize={() => {
                setAuthorized(true);
                setActionStatus(
                  `4-Eyes authorization recorded for ${selectedCode} by ${user?.full_name || "MLRO"}.`
                );
              }}
              authorizeLabel="Authorize Hold"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleEscalateCase}
                disabled={creatingCase || !txData}
                className="px-3 py-2 rounded-lg border border-[var(--vermilion)] bg-[var(--background)] font-mono text-xs text-[var(--vermilion-text)] hover:bg-[var(--vermilion)] hover:text-[var(--ink)] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {creatingCase ? "Escalating..." : "Open Formal Case"}
              </button>

              <Link
                href="/investigations/cases"
                className="px-3 py-2 rounded-lg border border-[var(--rule)] bg-[var(--background)] font-mono text-xs text-center text-[var(--foreground)] hover:border-[var(--brass)]"
              >
                Case Queue
              </Link>
            </div>

            {!hasPermission("cases:write") && (
              <p className="font-mono text-xs text-[var(--foreground-muted)]">
                Read-only clearance: formal holds require Case Analyst or MLRO permissions.
              </p>
            )}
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
        <div className="p-8 text-center font-mono text-xs text-[var(--foreground-muted)]">
          Loading three-pane investigation workspace...
        </div>
      }
    >
      <AIInvestigationWorkspaceContent />
    </Suspense>
  );
}
