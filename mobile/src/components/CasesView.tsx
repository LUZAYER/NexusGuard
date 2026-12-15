import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, X } from "lucide-react";
import {
  addCaseNote,
  fetchCaseDetail,
  fetchCases,
  synthesizeAiReport,
  updateCaseStatus,
} from "../lib/api";
import type { CaseDetail, CaseListItem } from "../types";
import { RiskBadge, SectionHeader, SkeletonRows, StatusTag, formatTimeAgo } from "./ui";

const STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Open", value: "open" },
  { label: "In Review", value: "in_review" },
  { label: "Resolved", value: "resolved" },
];

export function CasesView({
  onInspectTransaction,
}: {
  onInspectTransaction: (txnCode: string) => void;
}) {
  const [items, setItems] = useState<CaseListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityOnly, setPriorityOnly] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<CaseDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCases({
        status: statusFilter || undefined,
        priority: priorityOnly || undefined,
        page,
        page_size: 20,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cases");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, priorityOnly]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  async function openCase(code: string) {
    setDetailLoading(true);
    try {
      const detail = await fetchCaseDetail(code);
      setSelected(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load case detail");
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleStatusChange(newStatus: string, resolution?: string) {
    if (!selected) return;
    setActionBusy(true);
    try {
      await updateCaseStatus(
        selected.code,
        newStatus,
        resolution,
        resolution ? `Disposition via Mobile Command (${newStatus})` : undefined
      );
      await openCase(selected.code);
      void loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update case status");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteBody.trim()) return;
    setActionBusy(true);
    try {
      await addCaseNote(selected.code, noteBody.trim());
      setNoteBody("");
      await openCase(selected.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post note");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleGenerateAi() {
    if (!selected?.transaction_code) return;
    setActionBusy(true);
    try {
      await synthesizeAiReport(selected.transaction_code);
      await openCase(selected.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI synthesis failed");
    } finally {
      setActionBusy(false);
    }
  }

  const stepperStages = ["Proposed", "Reviewed", "Authorized", "Logged"];
  const activeStep =
    selected?.status === "resolved"
      ? 3
      : selected?.status === "in_review" || selected?.status === "in_progress"
        ? 1
        : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[var(--brass)]">
            01 // CASE TRIAGE QUEUE
          </div>
          <h1 className="font-serif-display text-2xl tracking-tight text-[var(--fg)]">
            Investigations ({total.toLocaleString("en-IN")})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadList()}
          className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono-data text-[10px] uppercase text-[var(--fg)] flex items-center gap-1.5 rounded-[2px]"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => {
              setPage(1);
              setStatusFilter(f.value);
            }}
            className={`border px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-[0.08em] rounded-[2px] ${
              statusFilter === f.value
                ? "border-[var(--brass)] bg-[var(--brass)] text-[#0F1311] font-semibold"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]"
            }`}
          >
            {f.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setPage(1);
            setPriorityOnly((p) => (p === "critical" ? "" : "critical"));
          }}
          className={`border px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-[0.08em] rounded-[2px] ${
            priorityOnly === "critical"
              ? "border-[var(--vermilion)] bg-[var(--vermilion)] text-[#E9E4D6] font-semibold"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]"
          }`}
        >
          [!] Critical Only
        </button>
      </div>

      {error ? (
        <div className="border border-[var(--vermilion)] bg-[var(--surface)] p-3 font-mono-data text-xs text-[var(--vermilion)]">
          {error}
        </div>
      ) : null}

      {loading ? (
        <SkeletonRows count={5} />
      ) : (
        <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
          {items.map((cs) => (
            <button
              key={cs.id}
              type="button"
              onClick={() => void openCase(cs.code)}
              className="w-full text-left p-3.5 space-y-2 active:bg-[var(--surface-alt)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-xs font-semibold text-[var(--brass)]">
                  {cs.code}
                </span>
                <div className="flex items-center gap-1.5">
                  <RiskBadge level={cs.priority} score={cs.risk_score} />
                  <StatusTag status={cs.status} />
                </div>
              </div>
              <div className="text-sm font-medium text-[var(--fg)] leading-snug">{cs.title}</div>
              <div className="flex items-center justify-between font-mono-data text-[10px] text-[var(--fg-muted)]">
                <span>
                  {cs.customer_code} · {cs.wallet_code}
                </span>
                <span>{formatTimeAgo(cs.updated_at)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-1 font-mono-data text-xs">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 flex items-center gap-1 disabled:opacity-40 rounded-[2px]"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </button>
        <span className="text-[var(--fg-muted)]">
          Page {page} / {Math.max(1, Math.ceil(total / 20)).toLocaleString("en-IN")}
        </span>
        <button
          type="button"
          disabled={page * 20 >= total}
          onClick={() => setPage((p) => p + 1)}
          className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 flex items-center gap-1 disabled:opacity-40 rounded-[2px]"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {selected || detailLoading ? (
        <div className="fixed inset-0 z-50 bg-[var(--bg)] overflow-y-auto px-4 py-5 safe-top safe-bottom">
          <div className="max-w-xl mx-auto space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <div className="font-mono-data text-[10px] uppercase tracking-[0.14em] text-[var(--brass)]">
                  CASE DOSSIER // MAKER-CHECKER
                </div>
                <div className="font-serif-display text-xl text-[var(--fg)]">
                  {selected?.code || "Loading..."}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="border border-[var(--border)] p-2 text-[var(--fg)] rounded-[2px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailLoading || !selected ? (
              <SkeletonRows count={4} />
            ) : (
              <>
                <div className="border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <RiskBadge level={selected.priority} score={selected.risk_score} />
                    <StatusTag status={selected.status} />
                  </div>
                  <div className="text-base font-medium text-[var(--fg)]">{selected.title}</div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)] font-mono-data text-[11px]">
                    <div>
                      <span className="text-[var(--fg-muted)] block text-[10px]">CUSTOMER</span>
                      <span>
                        {selected.customer_name} ({selected.customer_code})
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--fg-muted)] block text-[10px]">WALLET</span>
                      <span>{selected.wallet_code}</span>
                    </div>
                  </div>
                  {selected.transaction_code ? (
                    <button
                      type="button"
                      onClick={() => {
                        const code = selected.transaction_code!;
                        setSelected(null);
                        onInspectTransaction(code);
                      }}
                      className="mt-2 w-full border border-[var(--brass)] py-2 font-mono-data text-[11px] uppercase tracking-[0.1em] text-[var(--brass)] rounded-[2px]"
                    >
                      Inspect Transaction {selected.transaction_code}
                    </button>
                  ) : null}
                </div>

                <div>
                  <SectionHeader index="01" title="Authorization Workflow" />
                  <div className="grid grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-x divide-[var(--border)]">
                    {stepperStages.map((stage, i) => (
                      <div
                        key={stage}
                        className={`p-2 font-mono-data text-[10px] uppercase tracking-[0.06em] ${
                          i <= activeStep ? "text-[var(--brass)] bg-[var(--bg)]" : "text-[var(--fg-muted)]"
                        }`}
                      >
                        <div>0{i + 1}</div>
                        <div className="mt-0.5 font-semibold">{stage}</div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2.5">
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleStatusChange("in_review")}
                      className="border border-[var(--brass)] py-2 font-mono-data text-[10px] uppercase text-[var(--brass)] rounded-[2px]"
                    >
                      Mark Review
                    </button>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleStatusChange("resolved", "confirmed_fraud_mitigated")}
                      className="bg-[var(--vermilion)] text-[#E9E4D6] py-2 font-mono-data text-[10px] uppercase font-semibold rounded-[2px]"
                    >
                      Confirm Fraud
                    </button>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleStatusChange("resolved", "false_positive_cleared")}
                      className="bg-[var(--verdigris)] text-[#0F1311] py-2 font-mono-data text-[10px] uppercase font-semibold rounded-[2px]"
                    >
                      Clear FP
                    </button>
                  </div>
                </div>

                <div>
                  <SectionHeader
                    index="02"
                    title="Corroborating Evidence"
                    right={`${selected.evidence.length} signals`}
                  />
                  <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
                    {selected.evidence.length === 0 ? (
                      <div className="p-3 font-mono-data text-xs text-[var(--fg-muted)]">
                        No signal records attached.
                      </div>
                    ) : (
                      selected.evidence.map((ev) => (
                        <div key={ev.code} className="p-3 space-y-1">
                          <div className="flex items-center justify-between font-mono-data text-[11px]">
                            <span className="text-[var(--brass)]">
                              [{ev.code}] {ev.signal}
                            </span>
                            <span className="uppercase text-[var(--vermilion)]">{ev.severity}</span>
                          </div>
                          <p className="text-xs text-[var(--fg)] leading-relaxed">{ev.explanation}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {selected.transaction_code ? (
                  <div>
                    <SectionHeader
                      index="03"
                      title="AI Dossier Brief"
                      right={
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleGenerateAi()}
                          className="text-[var(--brass)] underline underline-offset-4"
                        >
                          {selected.ai_report ? "Re-run Synthesis" : "Synthesize Brief"}
                        </button>
                      }
                    />
                    <div className="border border-[var(--border)] bg-[var(--surface)] p-3 font-mono-data text-xs text-[var(--fg-muted)] whitespace-pre-wrap">
                      {selected.ai_report
                        ? JSON.stringify(selected.ai_report.content, null, 2)
                        : "Tap Synthesize Brief to generate grounded citations for this case."}
                    </div>
                  </div>
                ) : null}

                <div>
                  <SectionHeader
                    index="04"
                    title="Investigator Notes"
                    right={`${selected.notes.length} entries`}
                  />
                  <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)] mb-3">
                    {selected.notes.map((n) => (
                      <div key={n.id} className="p-3 space-y-1">
                        <div className="flex justify-between font-mono-data text-[10px] text-[var(--fg-muted)]">
                          <span>{n.author_name}</span>
                          <span>{formatTimeAgo(n.created_at)}</span>
                        </div>
                        <p className="text-xs text-[var(--fg)]">{n.body}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <input
                      type="text"
                      value={noteBody}
                      onChange={(e) => setNoteBody(e.target.value)}
                      placeholder="Append compliance note..."
                      className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--fg)] rounded-[2px]"
                    />
                    <button
                      type="submit"
                      disabled={actionBusy || !noteBody.trim()}
                      className="bg-[var(--brass)] text-[#0F1311] px-4 py-2 font-mono-data text-[10px] uppercase font-semibold rounded-[2px]"
                    >
                      Log
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
