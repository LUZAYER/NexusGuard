"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface CitationChipProps {
  code: string;
  label?: string;
  targetId?: string;
  onCite?: (code: string) => void;
  className?: string;
}

export function scrollAndHighlightCitation(code: string, explicitTargetId?: string) {
  if (typeof document === "undefined") return;
  const clean = code.replace(/^\[|\]$/g, "").trim();
  const candidates = [
    explicitTargetId,
    `citation-${clean}`,
    clean,
  ].filter(Boolean) as string[];

  let el: HTMLElement | null = null;
  for (const id of candidates) {
    el =
      document.getElementById(id) ||
      document.querySelector<HTMLElement>(`[data-citation-id="${id}"]`);
    if (el) break;
  }

  if (!el) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({
    behavior: prefersReduced ? "auto" : "smooth",
    block: "center",
  });
  el.classList.add("citation-target-active");
  window.setTimeout(() => {
    el?.classList.remove("citation-target-active");
  }, 1800);
}

export function CitationChip({
  code,
  label,
  targetId,
  onCite,
  className,
}: CitationChipProps) {
  const clean = code.replace(/^\[|\]$/g, "");

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onCite) {
      onCite(clean);
    } else {
      scrollAndHighlightCitation(clean, targetId);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={label ? `Jump to evidence ${clean}: ${label}` : `Jump to evidence ${clean}`}
      className={cn(
        "inline-flex items-center px-1.5 py-0.2 mx-0.5 font-mono text-xs font-medium text-[var(--brass-text)] bg-[var(--background)] border border-[var(--rule)] rounded-lg hover:border-[var(--brass)] cursor-pointer transition-colors align-baseline tabular-nums",
        className
      )}
    >
      [{clean}]
    </button>
  );
}

export function CiteText({
  text,
  onCite,
}: {
  text: string;
  onCite?: (code: string) => void;
}) {
  const parts = text.split(/(\[[A-Z]+\d+(?:-[A-Z0-9]+)?\])/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (/^\[[A-Z]+\d+(?:-[A-Z0-9]+)?\]$/.test(part)) {
          const code = part.slice(1, -1);
          return <CitationChip key={`${code}-${idx}`} code={code} onCite={onCite} />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
