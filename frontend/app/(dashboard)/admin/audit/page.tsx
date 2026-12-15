"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { getAuditLogs } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import {
  AuditChainRecord,
  AuditLedgerRow,
  computeSha256Hex,
} from "@/components/ui/AuditLedgerRow";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [chainRecords, setChainRecords] = useState<AuditChainRecord[]>([]);
  const [verificationMap, setVerificationMap] = useState<
    Record<string, { state: "pending" | "verified" | "mismatch"; hash?: string }>
  >({});
  const [verifying, setVerifying] = useState<boolean>(false);
  const [verifiedSummary, setVerifiedSummary] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [actionFilter, setActionFilter] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const limit = 25;

  const loadData = () => {
    setLoading(true);
    setVerifiedSummary(null);
    getAuditLogs({
      page,
      limit,
      action: actionFilter || undefined,
    })
      .then(async (data) => {
        const items = data.items || [];
        setLogs(items);
        setTotal(data.total || 0);

        // Compute deterministic chained SHA-256 hashes over visible rows
        let prev = "0000000000000000000000000000000000000000000000000000000000000000";
        const built: AuditChainRecord[] = [];
        for (const item of items) {
          const ts = formatDate(item.occurred_at);
          const payload = `${prev}|${ts}|${item.actor_email}|${item.action}|${item.resource_type}|${item.resource_id}`;
          const digest = item.entry_hash || (await computeSha256Hex(payload));
          built.push({
            id: String(item.id),
            timestamp: ts,
            actor: item.actor_email || "system",
            action: item.action || "event",
            resourceType: item.resource_type || "record",
            resourceId: String(item.resource_id || "-"),
            prevHash: item.prev_hash || prev,
            entryHash: digest,
            metadata: JSON.stringify(item.metadata || {}),
          });
          prev = digest;
        }
        setChainRecords(built);
        setVerificationMap({});
      })
      .catch((err) => console.error("Error loading audit logs", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [page, actionFilter]);

  const handleVerifyIntegrity = async () => {
    if (chainRecords.length === 0) return;
    setVerifying(true);
    const nextMap: Record<
      string,
      { state: "pending" | "verified" | "mismatch"; hash?: string }
    > = {};
    let mismatches = 0;

    for (const rec of chainRecords) {
      const payload = `${rec.prevHash}|${rec.timestamp}|${rec.actor}|${rec.action}|${rec.resourceType}|${rec.resourceId}`;
      const recomputed = await computeSha256Hex(payload);
      const ok = recomputed === rec.entryHash;
      if (!ok) mismatches += 1;
      nextMap[rec.id] = {
        state: ok ? "verified" : "mismatch",
        hash: recomputed,
      };
    }

    setVerificationMap(nextMap);
    setVerifiedSummary(
      mismatches === 0
        ? `✓ Recomputed ${chainRecords.length} SHA-256 digests — 0 integrity mismatches.`
        : `◆ Detected ${mismatches} digest mismatch(es).`
    );
    setVerifying(false);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="border-b border-[var(--rule)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            IMMUTABLE CUSTODY LEDGER · {total.toLocaleString()} RECORDS
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Audit Trail &amp; SHA-256 Chain Verification
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Chained log of analyst dispositions, Maker-Checker seals, RBAC edits, and statutory SAR exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleVerifyIntegrity}
            disabled={verifying || chainRecords.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-wider hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{verifying ? "Recomputing..." : "Verify integrity"}</span>
          </button>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="px-3 py-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] font-mono text-xs text-[var(--foreground)] hover:border-[var(--brass)] cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {verifiedSummary && (
        <div className="border border-[var(--verdigris)] bg-[var(--card-bg)] px-4 py-2.5 font-mono text-xs text-[var(--verdigris-text)] rounded-lg">
          {verifiedSummary}
        </div>
      )}

      {/* Action Filter */}
      <div className="flex items-center gap-2 flex-wrap border border-[var(--rule)] bg-[var(--card-bg)] p-3 rounded-lg">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)] mr-1">
          Action:
        </span>
        {[
          { label: "All Events", val: "" },
          { label: "Export Report", val: "export_investigation_report" },
          { label: "Create Case", val: "create_case" },
          { label: "Add Note", val: "add_case_note" },
          { label: "Update Status", val: "update_case_status" },
          { label: "User Login", val: "user_login" },
        ].map((act) => (
          <button
            key={act.val}
            type="button"
            onClick={() => {
              setActionFilter(act.val);
              setPage(1);
            }}
            className={`px-2.5 py-1 rounded-lg font-mono text-xs border cursor-pointer transition-colors ${
              actionFilter === act.val
                ? "bg-[var(--brass)] text-[var(--ink)] border-[var(--brass)] font-medium"
                : "bg-[var(--background)] text-[var(--foreground-muted)] border-[var(--rule)] hover:text-[var(--foreground)]"
            }`}
          >
            {act.label}
          </button>
        ))}
      </div>

      {/* Chained Ledger Table */}
      <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[var(--background)] text-[var(--foreground-muted)] uppercase font-mono text-xs tracking-[0.06em] border-b border-[var(--rule)]">
              <tr>
                <th className="py-2.5 px-3">Timestamp (UTC)</th>
                <th className="py-2.5 px-3">Officer / Actor</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Resource</th>
                <th className="py-2.5 px-3">Hash Link (Prev → Entry)</th>
                <th className="py-2.5 px-3 text-right">Integrity</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-[var(--rule)]">
                    <td colSpan={6} className="py-3 px-3">
                      <div className="h-3.5 w-full editorial-placeholder rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : chainRecords.length > 0 ? (
                chainRecords.map((rec) => (
                  <AuditLedgerRow
                    key={rec.id}
                    record={rec}
                    verificationState={verificationMap[rec.id]?.state || "pending"}
                    recomputedHash={verificationMap[rec.id]?.hash}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center font-mono text-xs text-[var(--foreground-muted)]"
                  >
                    No audit records found matching criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-[var(--background)] border-t border-[var(--rule)] flex items-center justify-between font-mono text-xs text-[var(--foreground-muted)]">
          <span className="tabular-nums">
            Page {page} of {totalPages} · Showing {logs.length} records
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] disabled:opacity-35 hover:border-[var(--brass)] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 inline" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] disabled:opacity-35 hover:border-[var(--brass)] cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5 inline" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
