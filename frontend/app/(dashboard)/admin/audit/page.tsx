"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  RefreshCw,
  Shield,
} from "lucide-react";
import { getAuditLogs } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [actionFilter, setActionFilter] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const limit = 25;

  const loadData = () => {
    setLoading(true);
    getAuditLogs({
      page,
      limit,
      action: actionFilter || undefined,
    })
      .then((data) => {
        setLogs(data.items || []);
        setTotal(data.total || 0);
      })
      .catch((err) => console.error("Error loading audit logs", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [page, actionFilter]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="surface-card rounded-[14px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)] tracking-tight flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-[#789DBB]" />
            <span>Audit Trail &amp; Regulatory Ledger</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-[7px] bg-[var(--background-secondary)] border border-[var(--card-border)] text-[var(--foreground)] tabular-nums">
              {total.toLocaleString()} Records
            </span>
          </h1>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Tamper-evident ledger of SOC analyst dispositions, escalations, RBAC changes, and executive PDF exports
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-[9px] bg-[#789DBB]/12 border border-[#789DBB]/28 text-[#789DBB] text-xs font-mono font-semibold flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5" />
          <span>SHA-256 Tamper Protection</span>
        </span>
      </div>

      {/* Filter Bar */}
      <div className="surface-card rounded-[12px] p-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[var(--foreground-muted)] font-semibold uppercase text-[10px] tracking-wider">
            Action Filter:
          </span>
          {[
            { label: "All Events", val: "" },
            { label: "Export Report", val: "export_investigation_report" },
            { label: "Create Case", val: "create_case" },
            { label: "Add Note", val: "add_case_note" },
            { label: "Update Status", val: "update_case_status" },
          ].map((act) => (
            <button
              key={act.val}
              type="button"
              onClick={() => {
                setActionFilter(act.val);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors border cursor-pointer ${
                actionFilter === act.val
                  ? "bg-[#789DBB] text-[#07090D] border-[#789DBB] font-semibold"
                  : "bg-[var(--background-secondary)] text-[var(--foreground-muted)] border-[var(--card-border)] hover:text-[var(--foreground)]"
              }`}
            >
              {act.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-medium bg-[var(--background-secondary)] border border-[var(--card-border)] text-[var(--foreground)] hover:border-[#789DBB]/40 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#789DBB] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Audit Table */}
      <div className="surface-card rounded-[14px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--background-secondary)] text-[var(--foreground-muted)] uppercase font-semibold text-[10px] tracking-wider border-b border-[var(--card-border)]">
              <tr>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Resource Type</th>
                <th className="py-3 px-4">Resource ID</th>
                <th className="py-3 px-4">Audit Metadata</th>
                <th className="py-3 px-4 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)] tabular-nums">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[var(--foreground-muted)]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#789DBB]" />
                    Querying immutable audit ledger...
                  </td>
                </tr>
              ) : logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                    <td className="py-2.5 px-4 text-[var(--foreground-muted)] font-mono text-[11px]">
                      {formatDate(log.occurred_at)}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">
                      {log.actor_email}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-[6px] bg-[var(--background-secondary)] border border-[var(--card-border)] text-[#9DA8B5]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 uppercase text-[10px] font-semibold text-[var(--foreground-muted)]">
                      {log.resource_type}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#789DBB]">
                      {log.resource_id}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[var(--foreground-muted)] max-w-xs truncate">
                      {JSON.stringify(log.metadata)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-[11px] text-[var(--foreground-muted)]">
                      {log.ip_address || "127.0.0.1"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[var(--foreground-muted)]">
                    No audit records found matching criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 bg-[var(--background-secondary)] border-t border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--foreground-muted)]">
          <span className="font-mono">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-[8px] border border-[var(--card-border)] bg-[var(--card-bg)] disabled:opacity-35 hover:border-[#789DBB]/40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 inline" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-[8px] border border-[var(--card-border)] bg-[var(--card-bg)] disabled:opacity-35 hover:border-[#789DBB]/40 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5 inline" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
