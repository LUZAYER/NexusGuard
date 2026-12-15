"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AuditChainRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  resourceType: string;
  resourceId: string;
  prevHash: string;
  entryHash: string;
  metadata?: string;
}

export async function computeSha256Hex(payload: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Deterministic non-crypto fallback only if SubtleCrypto is unavailable
  let h = 0x811c9dc5;
  for (let i = 0; i < payload.length; i += 1) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(64, "0");
}

export function truncateHash(hash: string, prefix = 10, suffix = 6): string {
  if (!hash) return "0000000000";
  if (hash.length <= prefix + suffix + 3) return hash;
  return `${hash.slice(0, prefix)}…${hash.slice(-suffix)}`;
}

interface AuditLedgerRowProps {
  record: AuditChainRecord;
  verificationState?: "pending" | "verified" | "mismatch";
  recomputedHash?: string;
}

export function AuditLedgerRow({
  record,
  verificationState = "pending",
  recomputedHash,
}: AuditLedgerRowProps) {
  const stateLabel =
    verificationState === "verified"
      ? "✓ MATCH"
      : verificationState === "mismatch"
        ? "◆ MISMATCH"
        : "○ UNCHECKED";

  const stateClass =
    verificationState === "verified"
      ? "text-[var(--verdigris-text)] border-[var(--verdigris)]"
      : verificationState === "mismatch"
        ? "text-[var(--vermilion-text)] border-[var(--vermilion)]"
        : "text-[var(--foreground-muted)] border-[var(--rule)]";

  return (
    <tr className="border-b border-[var(--rule)] hover:bg-[var(--surface-hover)] transition-colors text-xs">
      <td className="py-2.5 px-3 font-mono text-xs text-[var(--foreground-muted)] whitespace-nowrap tabular-nums">
        {record.timestamp}
      </td>
      <td className="py-2.5 px-3 text-[var(--foreground)] font-medium whitespace-nowrap">
        {record.actor}
      </td>
      <td className="py-2.5 px-3 font-mono text-xs text-[var(--brass-text)] whitespace-nowrap">
        {record.action}
      </td>
      <td className="py-2.5 px-3 font-mono text-xs text-[var(--foreground)] whitespace-nowrap">
        {record.resourceType} / {record.resourceId}
      </td>
      <td className="py-2.5 px-3 font-mono text-xs text-[var(--foreground-muted)] whitespace-nowrap tabular-nums">
        <span title={record.prevHash}>{truncateHash(record.prevHash, 8, 4)}</span>
        <span className="mx-1.5 text-[var(--brass-text)]">→</span>
        <span className="text-[var(--foreground)]" title={record.entryHash}>
          {truncateHash(record.entryHash, 10, 6)}
        </span>
      </td>
      <td className="py-2.5 px-3 text-right whitespace-nowrap">
        <span
          title={recomputedHash ? `Recomputed: ${recomputedHash}` : undefined}
          className={cn(
            "inline-block px-2 py-0.5 border font-mono text-xs uppercase tracking-wider rounded-lg",
            stateClass
          )}
        >
          {stateLabel}
        </span>
      </td>
    </tr>
  );
}
