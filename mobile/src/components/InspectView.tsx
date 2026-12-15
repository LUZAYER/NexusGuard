import { useCallback, useEffect, useState } from "react";
import { Network, Search, Sparkles } from "lucide-react";
import { fetchTransaction, fetchTransactions, synthesizeAiReport } from "../lib/api";
import type { TransactionDetail } from "../types";
import { RiskBadge, ScoreBar, SectionHeader, SkeletonRows, formatBDT, formatTimeAgo } from "./ui";

interface InspectViewProps {
  initialTxnCode: string;
  onOpenNetwork: (entityCode: string) => void;
}

export function InspectView({ initialTxnCode, onOpenNetwork }: InspectViewProps) {
  const [query, setQuery] = useState(initialTxnCode || "TXN-982173");
  const [detail, setDetail] = useState<TransactionDetail | null>(null);
  const [recentList, setRecentList] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [aiResult, setAiResult] = useState<Record<string, unknown> | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTxn = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    setAiResult(null);
    try {
      const d = await fetchTransaction(code.trim());
      setDetail(d);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction lookup failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setQuery(initialTxnCode || "TXN-982173");
    void loadTxn(initialTxnCode || "TXN-982173");
  }, [initialTxnCode, loadTxn]);

  useEffect(() => {
    fetchTransactions({ risk_level: "critical", page: 1, page_size: 8 })
      .then((res) => setRecentList(res.items || []))
      .catch(() => undefined);
  }, []);

  async function handleAi() {
    if (!detail) return;
    setAiBusy(true);
    try {
      const res = await synthesizeAiReport(detail.code);
      setAiResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI brief synthesis failed");
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[var(--brass)]">
          01 // FORENSIC INSPECTOR
        </div>
        <h1 className="font-serif-display text-2xl tracking-tight text-[var(--fg)]">
          Transaction &amp; ATO Telemetry
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) void loadTxn(query);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter TXN-982173..."
          className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono-data text-xs text-[var(--fg)] rounded-[2px]"
        />
        <button
          type="submit"
          className="bg-[var(--brass)] text-[#0F1311] px-3.5 py-2 font-mono-data text-[10px] uppercase font-semibold flex items-center gap-1 rounded-[2px]"
        >
          <Search className="w-3.5 h-3.5" /> Lookup
        </button>
      </form>

      {error ? (
        <div className="border border-[var(--vermilion)] bg-[var(--surface)] p-3 font-mono-data text-xs text-[var(--vermilion)]">
          {error}
        </div>
      ) : null}

      {loading || !detail ? (
        <SkeletonRows count={4} />
      ) : (
        <>
          <div className="border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3 rounded-[2px]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono-data text-xs text-[var(--brass)]">{detail.code}</div>
                <div className="font-serif-display text-3xl text-[var(--fg)] tabular-nums mt-0.5">
                  {formatBDT(detail.amount)}
                </div>
              </div>
              <RiskBadge level={detail.risk_level || "low"} score={detail.overall_risk} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border)] font-mono-data text-[11px]">
              <div>
                <span className="text-[var(--fg-muted)] block text-[10px]">ORIGIN</span>
                <span>
                  {detail.customer_name} ({detail.wallet_code})
                </span>
              </div>
              <div>
                <span className="text-[var(--fg-muted)] block text-[10px]">RECIPIENT WALLET</span>
                <span>{detail.recipient_wallet_code || "—"}</span>
              </div>
              <div>
                <span className="text-[var(--fg-muted)] block text-[10px]">DEVICE</span>
                <span className={detail.device_is_new ? "text-[var(--vermilion)]" : ""}>
                  {detail.device_code || "—"} {detail.device_model ? `(${detail.device_model})` : ""}
                </span>
              </div>
              <div>
                <span className="text-[var(--fg-muted)] block text-[10px]">LOCATION / TIME</span>
                <span>
                  {detail.location_name || "Dhaka"} · {formatTimeAgo(detail.occurred_at)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => onOpenNetwork(detail.recipient_wallet_code || detail.wallet_code)}
                className="border border-[var(--border)] py-2 font-mono-data text-[10px] uppercase text-[var(--fg)] flex items-center justify-center gap-1.5 active:border-[var(--brass)] rounded-[2px]"
              >
                <Network className="w-3.5 h-3.5 text-[var(--brass)]" />
                Graph Cluster
              </button>
              <button
                type="button"
                disabled={aiBusy}
                onClick={() => void handleAi()}
                className="border border-[var(--brass)] py-2 font-mono-data text-[10px] uppercase text-[var(--brass)] flex items-center justify-center gap-1.5 rounded-[2px]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiBusy ? "Synthesizing..." : "AI Brief"}
              </button>
            </div>
          </div>

          <section>
            <SectionHeader index="02" title="4-Engine Risk Attribution" />
            <div className="border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-3 rounded-[2px]">
              <ScoreBar label="Transaction Velocity & Rules" value={detail.transaction_risk} />
              <ScoreBar label="Behavioral Baseline Deviation" value={detail.behavior_risk} />
              <ScoreBar label="WalletGuard ATO Posture" value={detail.ato_risk} />
              <ScoreBar label="Network Mule Graph" value={detail.network_risk ?? 15} />
            </div>
          </section>

          {aiResult ? (
            <section>
              <SectionHeader index="03" title="AI Evidence Brief" />
              <div className="border border-[var(--brass)] bg-[var(--surface)] p-3 font-mono-data text-xs text-[var(--fg)] whitespace-pre-wrap">
                {JSON.stringify(aiResult, null, 2)}
              </div>
            </section>
          ) : null}

          <section>
            <SectionHeader
              index="04"
              title="Forensic Citations"
              right={`${detail.evidence.length} signals`}
            />
            <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
              {detail.evidence.map((ev) => (
                <div key={ev.code} className="p-3 space-y-1">
                  <div className="flex items-center justify-between font-mono-data text-[11px]">
                    <span className="text-[var(--brass)]">
                      [{ev.code}] {ev.signal}
                    </span>
                    <span className="text-[var(--fg-muted)]">
                      conf {(ev.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-xs text-[var(--fg)] leading-relaxed">{ev.explanation}</p>
                  {ev.value || ev.baseline ? (
                    <div className="font-mono-data text-[10px] text-[var(--fg-muted)]">
                      Observed: {ev.value || "—"} | Baseline: {ev.baseline || "—"}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {recentList.length > 0 ? (
        <section>
          <SectionHeader index="05" title="Recent Critical Sample" />
          <div className="flex flex-wrap gap-1.5">
            {recentList.map((row) => {
              const code = String(row.code || "");
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setQuery(code);
                    void loadTxn(code);
                  }}
                  className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono-data text-[11px] text-[var(--fg)] active:border-[var(--brass)] rounded-[2px]"
                >
                  {code}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
