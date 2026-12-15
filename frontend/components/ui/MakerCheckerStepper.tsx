"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface MakerCheckerStage {
  stage: "Proposed" | "Reviewed" | "Authorized" | "Logged";
  officer: string;
  role: string;
  timestamp: string;
  status: "done" | "active" | "pending";
}

interface MakerCheckerStepperProps {
  stages?: MakerCheckerStage[];
  authorized?: boolean;
  onAuthorize?: () => void;
  authorizeLabel?: string;
  disabled?: boolean;
  stampText?: string;
  vertical?: boolean;
  className?: string;
}

const DEFAULT_STAGES: MakerCheckerStage[] = [
  {
    stage: "Proposed",
    officer: "Sadia Jannat",
    role: "L1 Analyst",
    timestamp: "2026-12-15 02:13:04 UTC",
    status: "done",
  },
  {
    stage: "Reviewed",
    officer: "Rafi Mahmud",
    role: "L2 Reviewer",
    timestamp: "2026-12-15 02:14:19 UTC",
    status: "done",
  },
  {
    stage: "Authorized",
    officer: "Reyazul Islam",
    role: "MLRO Authority",
    timestamp: "Pending signature",
    status: "active",
  },
  {
    stage: "Logged",
    officer: "SHA-256 Ledger",
    role: "Immutable Chain",
    timestamp: "Awaiting seal",
    status: "pending",
  },
];

export function MakerCheckerStepper({
  stages = DEFAULT_STAGES,
  authorized = false,
  onAuthorize,
  authorizeLabel = "Countersign & Authorize",
  disabled = false,
  stampText = "COUNTERSIGNED · BFIU 4-EYES",
  vertical = false,
  className,
}: MakerCheckerStepperProps) {
  const glyphMap = {
    done: "✓",
    active: "◆",
    pending: "◇",
  };

  return (
    <div
      className={cn(
        "border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg overflow-hidden",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--background)]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            Maker-Checker Rail
          </span>
          <span className="font-mono text-xs text-[var(--foreground-muted)]">
            4-Eyes
          </span>
        </div>
        {authorized ? (
          <span className="inline-block border border-[var(--brass)] bg-[var(--brass)] px-2.5 py-0.5 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink)] rounded-lg">
            {stampText}
          </span>
        ) : (
          onAuthorize && (
            <button
              type="button"
              onClick={onAuthorize}
              disabled={disabled}
              className="px-3 py-1 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-[0.06em] rounded-lg hover:opacity-90 disabled:opacity-50 cursor-pointer transition-opacity"
            >
              {authorizeLabel}
            </button>
          )
        )}
      </div>

      <ol
        className={
          vertical
            ? "divide-y divide-[var(--rule)]"
            : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]"
        }
      >
        {stages.map((step, index) => {
          const resolvedStatus =
            authorized && (step.stage === "Authorized" || step.stage === "Logged")
              ? "done"
              : step.status;
          const statusColor =
            resolvedStatus === "done"
              ? "text-[var(--brass-text)]"
              : resolvedStatus === "active"
                ? "text-amber-500 dark:text-amber-400"
                : "text-[var(--foreground-muted)]";

          if (vertical) {
            return (
              <li key={step.stage} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground-muted)] whitespace-nowrap">
                      0{index + 1} · {step.stage}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[var(--foreground)] truncate mt-0.5">
                    {step.officer}{" "}
                    <span className="font-mono font-normal text-[var(--foreground-muted)]">
                      ({step.role})
                    </span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className={cn("font-mono text-xs font-medium block whitespace-nowrap", statusColor)}>
                    {glyphMap[resolvedStatus]}{" "}
                    {resolvedStatus === "done"
                      ? "Verified"
                      : resolvedStatus === "active"
                        ? "Pending"
                        : "Queued"}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--foreground-muted)] tabular-nums block whitespace-nowrap">
                    {authorized && step.stage === "Authorized"
                      ? "Stamped by MLRO"
                      : authorized && step.stage === "Logged"
                        ? "SHA-256 Anchored"
                        : step.timestamp}
                  </span>
                </div>
              </li>
            );
          }

          return (
            <li key={step.stage} className="p-3.5 flex flex-col justify-between gap-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] whitespace-nowrap">
                  0{index + 1} / {step.stage}
                </span>
                <span className={cn("font-mono text-xs font-medium whitespace-nowrap", statusColor)}>
                  {glyphMap[resolvedStatus]}{" "}
                  {resolvedStatus === "done"
                    ? "Verified"
                    : resolvedStatus === "active"
                      ? "Pending"
                      : "Queued"}
                </span>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-[var(--foreground)]">
                  {step.officer}
                </p>
                <p className="font-mono text-xs text-[var(--foreground-muted)]">
                  {step.role}
                </p>
              </div>
              <div className="pt-1.5 border-t border-[var(--rule)] font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                {authorized && step.stage === "Authorized"
                  ? "Stamped by MLRO"
                  : authorized && step.stage === "Logged"
                    ? "SHA-256 Anchored"
                    : step.timestamp}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
