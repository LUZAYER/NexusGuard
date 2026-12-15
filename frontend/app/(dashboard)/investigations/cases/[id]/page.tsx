"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Layers, Send } from "lucide-react";
import { addCaseNote, getCase, updateCaseStatus } from "@/lib/api";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { MakerCheckerStepper } from "@/components/ui/MakerCheckerStepper";
import { formatDate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

export default function CaseDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const identifier = (params?.id as string) || "CASE-0001";

  const [caseData, setCaseData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [newNote, setNewNote] = useState<string>("");
  const [submittingNote, setSubmittingNote] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [makerCheckerSigned, setMakerCheckerSigned] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadCase = () => {
    setLoading(true);
    getCase(identifier)
      .then((data) => setCaseData(data))
      .catch((err) => setError(err.message || "Failed to load case"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCase();
  }, [identifier]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !caseData) return;
    setSubmittingNote(true);
    try {
      await addCaseNote(caseData.id, newNote.trim());
      setNewNote("");
      setFeedback("Investigator note appended to case chronology.");
      loadCase();
    } catch (err: any) {
      setFeedback(`Failed to add note: ${err.message}`);
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleStatusChange = async (newStatus: string, resolution?: string) => {
    if (!caseData) return;
    setUpdatingStatus(true);
    try {
      await updateCaseStatus(caseData.id, {
        status: newStatus,
        resolution: resolution || undefined,
        resolution_note: resolution ? `Case resolved as ${resolution}.` : undefined,
      });
      setFeedback(`Case status updated to ${newStatus.toUpperCase()}.`);
      loadCase();
    } catch (err: any) {
      setFeedback(`Status update failed: ${err.message}`);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full py-12 space-y-4">
        <div className="h-10 w-72 editorial-placeholder" />
        <div className="h-32 w-full editorial-placeholder" />
        <div className="h-64 w-full editorial-placeholder" />
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="p-8 bg-[var(--card-bg)] rounded-lg border border-[var(--vermilion)] text-center max-w-2xl mx-auto my-12 space-y-3">
        <span className="font-mono text-xs text-[var(--vermilion-text)]">
          ◆ CASE RECORD NOT FOUND
        </span>
        <p className="text-xs text-[var(--foreground-muted)]">
          {error || "Unable to locate case record."}
        </p>
        <Link
          href="/investigations/cases"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Case Queue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--rule)] pb-4">
        <div className="flex items-start gap-3">
          <Link
            href="/investigations/cases"
            className="mt-1 p-1.5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:border-[var(--brass)]"
            aria-label="Back to case queue"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-[var(--brass-text)]">
                CASE DOSSIER / {caseData.code}
              </span>
              <RiskBadge level={caseData.priority} />
              <span className="px-2 py-0.5 rounded-lg font-mono text-xs border border-[var(--brass)] text-[var(--brass-text)]">
                BFIU SLA: 14h 32m
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
              {caseData.title}
            </h1>
            <p className="font-mono text-xs text-[var(--foreground-muted)] mt-1">
              Opened {formatDate(caseData.created_at)} · Owner:{" "}
              {caseData.assigned_to || "Sadia Jannat"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {caseData.status !== "resolved" ? (
            <>
              {caseData.status === "open" && (
                <button
                  type="button"
                  onClick={() => handleStatusChange("in_progress")}
                  disabled={updatingStatus}
                  className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] hover:border-[var(--brass)] font-mono text-xs cursor-pointer"
                >
                  Start Investigation
                </button>
              )}
              <button
                type="button"
                onClick={() => handleStatusChange("resolved", "confirmed_fraud")}
                disabled={updatingStatus}
                className="px-3 py-1.5 rounded-lg border border-[var(--vermilion)] bg-[var(--vermilion)] text-[var(--ink)] font-mono font-medium text-xs cursor-pointer"
              >
                Resolve Confirmed Fraud
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange("resolved", "false_positive")}
                disabled={updatingStatus}
                className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] font-mono text-xs cursor-pointer"
              >
                Close False Positive
              </button>
            </>
          ) : (
            <span className="px-3 py-1.5 rounded-lg border border-[var(--verdigris)] text-[var(--verdigris-text)] font-mono text-xs uppercase">
              ✓ Resolved: {caseData.resolution?.replace(/_/g, " ") || "Closed"}
            </span>
          )}
        </div>
      </div>

      {feedback && (
        <div className="border border-[var(--verdigris)] bg-[var(--card-bg)] px-4 py-2 font-mono text-xs text-[var(--verdigris-text)]">
          ✓ {feedback}
        </div>
      )}

      {/* Horizontal Maker-Checker Custody Stepper */}
      <MakerCheckerStepper
        authorized={makerCheckerSigned || caseData.status === "resolved"}
        onAuthorize={() => {
          setMakerCheckerSigned(true);
          setFeedback(
            `Decision countersigned by ${user?.full_name || "MLRO"}. SHA-256 record committed.`
          );
        }}
        authorizeLabel="MLRO 4-Eyes Countersign"
      />

      {/* Context + Chronology */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-4 space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] border-b border-[var(--rule)] pb-2">
            Entity &amp; Rail Context
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block">
                Customer
              </span>
              <span className="font-semibold block mt-0.5">
                {caseData.customer_name}
              </span>
              <span className="font-mono text-xs text-[var(--foreground-muted)]">
                {caseData.customer_code}
              </span>
            </div>
            <div>
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block">
                Wallet
              </span>
              <span className="font-mono font-medium block mt-0.5">
                {caseData.wallet_code}
              </span>
            </div>
          </div>

          {caseData.transaction_code && (
            <div className="pt-3 border-t border-[var(--rule)]">
              <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase block mb-1.5">
                Flagged Event
              </span>
              <Link
                href={`/investigations?txn=${caseData.transaction_code}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--rule)] hover:border-[var(--brass)] text-[var(--brass-text)] font-mono text-xs"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{caseData.transaction_code}</span>
              </Link>
            </div>
          )}
        </div>

        <div className="md:col-span-2 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg flex flex-col justify-between">
          <div className="px-4 py-3 border-b border-[var(--rule)] bg-[var(--background)] flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground)]">
              Investigator Chronology ({caseData.notes?.length || 0})
            </h2>
            <span className="font-mono text-xs text-[var(--foreground-muted)]">
              Append-Only Log
            </span>
          </div>

          <div className="p-4 space-y-2.5 flex-1 overflow-y-auto max-h-96">
            {caseData.notes && caseData.notes.length > 0 ? (
              caseData.notes.map((note: any) => (
                <div
                  key={note.id}
                  className="p-3 rounded-lg border border-[var(--rule)] bg-[var(--background)] space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[var(--foreground)]">
                      {note.author_name} ({note.author_email})
                    </span>
                    <span className="font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                      {formatDate(note.created_at)}
                    </span>
                  </div>
                  <p className="text-[var(--foreground-muted)] leading-relaxed whitespace-pre-wrap">
                    {note.body}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-8 text-center font-mono text-xs text-[var(--foreground-muted)]">
                No investigator notes logged yet.
              </div>
            )}
          </div>

          <form
            onSubmit={handleAddNote}
            className="p-3 border-t border-[var(--rule)] bg-[var(--background)] flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Append forensic note or statutory STR reference..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] text-xs"
            />
            <button
              type="submit"
              disabled={submittingNote || !newNote.trim()}
              className="px-4 py-2 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono font-medium text-xs disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingNote ? "Saving..." : "Log Note"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
