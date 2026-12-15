"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { RiskBadge } from "./RiskBadge";
import { cn } from "@/lib/utils";

export interface EvidenceCardData {
  code: string;
  source?: string;
  engine?: string;
  severity: string;
  title?: string;
  signal?: string;
  description?: string;
  explanation?: string;
  observed_value?: string | null;
  value?: string | null;
  baseline_value?: string | null;
  baseline?: string | null;
  confidence?: number;
  weight?: number;
  features?: Record<string, any>;
  details?: Record<string, any>;
}

interface EvidenceCardProps {
  evidence: EvidenceCardData;
  citationId?: string;
  className?: string;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({
  evidence,
  citationId,
  className,
}) => {
  const [expanded, setExpanded] = useState(false);

  const title = evidence.title || evidence.signal || "Forensic Anomaly";
  const desc = evidence.description || evidence.explanation || "";
  const observed = evidence.observed_value ?? evidence.value;
  const base = evidence.baseline_value ?? evidence.baseline;
  const source = evidence.source || evidence.engine || "ML";
  const details = evidence.features || evidence.details || {};
  const resolvedCitation = citationId || evidence.code;

  return (
    <div
      id={`citation-${resolvedCitation}`}
      data-citation-id={resolvedCitation}
      className={cn(
        "rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] p-4 hover:border-[var(--brass)] transition-colors",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-lg bg-[var(--background)] text-[var(--brass-text)] border border-[var(--rule)] tabular-nums">
            [{resolvedCitation}]
          </span>
          <span className="font-mono text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-[0.06em]">
            {source}
          </span>
        </div>

        <RiskBadge level={evidence.severity} />
      </div>

      <div className="mt-2.5">
        <h4 className="text-sm font-semibold text-[var(--foreground)] leading-snug">
          {title}
        </h4>
        {desc && (
          <p className="mt-1 text-xs text-[var(--foreground-muted)] leading-relaxed">
            {desc}
          </p>
        )}
      </div>

      {(observed !== undefined || base !== undefined) && (
        <div className="mt-3 grid grid-cols-2 border border-[var(--rule)] bg-[var(--background)] divide-x divide-[var(--rule)] text-xs">
          <div className="p-2.5">
            <span className="block font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
              Observed
            </span>
            <span className="font-mono font-medium text-[var(--foreground)] tabular-nums truncate block mt-0.5">
              {observed ?? "N/A"}
            </span>
          </div>
          <div className="p-2.5">
            <span className="block font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
              Baseline
            </span>
            <span className="font-mono text-[var(--foreground-muted)] tabular-nums truncate block mt-0.5">
              {base ?? "N/A"}
            </span>
          </div>
        </div>
      )}

      {Object.keys(details).length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-[var(--rule)]">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center justify-between w-full font-mono text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
          >
            <span>
              {expanded ? "Hide Forensic Parameters" : "Inspect Forensic Parameters"}
            </span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {expanded && (
            <pre className="mt-2 p-2.5 rounded-lg bg-[var(--background)] border border-[var(--rule)] text-[var(--foreground)] font-mono text-xs overflow-x-auto max-h-40">
              {JSON.stringify(details, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
