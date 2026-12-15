"use client";

import React, { useState } from "react";
import { Download, FileText } from "lucide-react";
import { generateAIReport, downloadReportPDF } from "@/lib/api";
import { CiteText, CitationChip } from "./CitationChip";

interface RecommendedAction {
  action: string;
  priority: string;
  sla: string;
  rationale: string;
}

export interface AIReportData {
  status: string;
  model_name?: string;
  latency_ms?: number;
  executive_summary?: string;
  attack_hypothesis?: string;
  recommended_actions?: RecommendedAction[];
  evidence_codes?: string[];
  context_hash?: string;
  generated_at?: string;
}

interface InvestigationReportViewProps {
  report: AIReportData | null;
  transactionCode: string;
  onRefresh?: () => void;
  onCite?: (code: string) => void;
  className?: string;
}

export const InvestigationReportView: React.FC<InvestigationReportViewProps> = ({
  report: initialReport,
  transactionCode,
  onRefresh,
  onCite,
  className,
}) => {
  const [report, setReport] = useState<AIReportData | null>(initialReport);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data: any = await generateAIReport(transactionCode);
      if (data.report) {
        setReport({
          status: data.status,
          model_name: data.model_name,
          latency_ms: data.latency_ms,
          ...data.report,
        });
      }
      if (onRefresh) onRefresh();
    } catch (err: any) {
      setError(
        err.message || "Failed to generate AI investigation advisory report."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const blob = await downloadReportPDF(transactionCode);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Incident-Report-${transactionCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
      setError("Failed to export PDF dossier.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className={`bg-[var(--card-bg)] rounded-lg border border-[var(--rule)] overflow-hidden ${className || ""}`}
    >
      <div className="bg-[var(--background)] px-5 py-3.5 border-b border-[var(--rule)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FileText className="w-4 h-4 text-[var(--brass-text)]" />
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)] flex items-center gap-2">
              <span>Case Dossier Synthesis</span>
              <span className="font-mono text-xs border border-[var(--rule)] px-1.5 py-0.5 text-[var(--brass-text)] rounded-lg">
                ADVISORY
              </span>
            </h3>
            <p className="font-mono text-xs text-[var(--foreground-muted)]">
              Citation-grounded SAR working paper
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {report && (
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs border border-[var(--rule)] bg-[var(--card-bg)] hover:border-[var(--brass)] text-[var(--foreground)] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? "Exporting..." : "Export PDF"}
            </button>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-medium bg-[var(--brass)] text-[var(--ink)] hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Synthesizing..."
              : report
                ? "Regenerate Dossier"
                : "Synthesize Dossier"}
          </button>
        </div>
      </div>

      <div className="bg-[var(--background)] border-b border-[var(--rule)] px-5 py-2 font-mono text-xs text-[var(--foreground-muted)]">
        <strong className="text-[var(--brass-text)] font-medium">
          HUMAN AUTHORITY:
        </strong>{" "}
        Advisory output ({report?.model_name || "Ollama Local"}). Consequential
        account actions require officer countersignature.
      </div>

      {error && (
        <div className="p-4 font-mono text-xs text-[var(--vermilion-text)] border-b border-[var(--vermilion)] bg-[var(--background)]">
          ◆ {error}
        </div>
      )}

      {report ? (
        <div className="p-5 space-y-4">
          <div>
            <h4 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
              01 · Executive Summary
            </h4>
            <p className="mt-1.5 text-sm text-[var(--foreground)] leading-relaxed bg-[var(--background)] p-3.5 rounded-lg border border-[var(--rule)]">
              <CiteText
                text={
                  (report as any).summary ||
                  report.executive_summary ||
                  "Observed amount and device deviation exceed customer baseline [S1]."
                }
                onCite={onCite}
              />
            </p>
          </div>

          {(report as any).key_risk_indicators &&
            (report as any).key_risk_indicators.length > 0 && (
              <div>
                <h4 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                  02 · Key Risk Indicators
                </h4>
                <ul className="mt-1.5 divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                  {(report as any).key_risk_indicators.map(
                    (kri: string, idx: number) => (
                      <li key={idx} className="px-3.5 py-2 flex items-start gap-2">
                        <span className="font-mono text-[var(--vermilion-text)] shrink-0">
                          ◆
                        </span>
                        <span>
                          <CiteText text={kri} onCite={onCite} />
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

          <div>
            <h4 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
              03 · Behavioral &amp; Graph Hypothesis
            </h4>
            <div className="mt-1.5 text-xs text-[var(--foreground)] leading-relaxed bg-[var(--background)] p-3.5 rounded-lg border border-[var(--rule)]">
              <CiteText
                text={
                  (report as any).behavioral_analysis ||
                  report.attack_hypothesis ||
                  "Session kinetics and device fingerprint diverge from 30-day anchor [S2]."
                }
                onCite={onCite}
              />
              {Array.isArray(report.evidence_codes) &&
                report.evidence_codes.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-[var(--rule)] flex items-center flex-wrap gap-1.5">
                    <span className="font-mono text-xs text-[var(--foreground-muted)] mr-1">
                      Linked Citations:
                    </span>
                    {report.evidence_codes.map((c) => (
                      <CitationChip key={c} code={c} onCite={onCite} />
                    ))}
                  </div>
                )}
            </div>
          </div>

          {((report as any).recommended_investigation_steps ||
            report.recommended_actions) && (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                04 · Recommended Controls
              </h4>
              <div className="mt-1.5 divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--background)]">
                {(report as any).recommended_investigation_steps
                  ? (report as any).recommended_investigation_steps.map(
                      (step: string, idx: number) => (
                        <div
                          key={idx}
                          className="p-3 flex items-center gap-2.5 text-xs text-[var(--foreground)]"
                        >
                          <span className="font-mono text-[var(--brass-text)]">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          <span>
                            <CiteText text={step} onCite={onCite} />
                          </span>
                        </div>
                      )
                    )
                  : report.recommended_actions?.map((act, idx) => (
                      <div
                        key={idx}
                        className="p-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-medium text-[var(--foreground)]">
                            {act.action}
                          </span>
                          <p className="text-[var(--foreground-muted)] text-xs mt-0.5">
                            {act.rationale}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[var(--brass-text)] shrink-0">
                          {act.priority.toUpperCase()} · SLA {act.sla}
                        </span>
                      </div>
                    ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--foreground-muted)] font-mono">
            <span>
              Model: <strong className="text-[var(--foreground)]">{report.model_name || "qwen3:8b"}</strong> · {report.status || "completed"}
            </span>
            {report.latency_ms && <span className="tabular-nums">{report.latency_ms} ms</span>}
            {report.context_hash && (
              <span className="truncate max-w-[200px]" title={report.context_hash}>
                {report.context_hash.slice(0, 16)}…
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-[var(--foreground-muted)] text-xs">
          <p className="font-medium text-[var(--foreground)]">
            No advisory dossier generated for {transactionCode}
          </p>
          <p className="mt-1">
            Run synthesis to generate citation-linked findings mapped to SHAP features and graph edges.
          </p>
        </div>
      )}
    </div>
  );
};
