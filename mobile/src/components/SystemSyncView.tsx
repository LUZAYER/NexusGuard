import { useEffect, useState } from "react";
import { Download, GitBranch, LogOut, RefreshCw, SunMoon } from "lucide-react";
import { fetchAuditLogs, fetchDatabaseOverview, getApiBase, setApiBase } from "../lib/api";
import {
  checkAndApplyGitUpdate,
  downloadAndInstallApk,
  getEmbeddedMeta,
  getManifestUrl,
  getUpdaterState,
  isAutoSyncEnabled,
  resetOtaBundle,
  setAutoSyncEnabled,
  setManifestUrl,
} from "../lib/updater";
import type { AuditLogItem, AuthUser, UpdateCheckResult } from "../types";
import { SectionHeader, SkeletonRows, formatTimeAgo } from "./ui";

interface SystemSyncViewProps {
  user: AuthUser;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  updateResult: UpdateCheckResult | null;
  onUpdateResult: (res: UpdateCheckResult) => void;
  onSignOut: () => void;
}

export function SystemSyncView({
  user,
  theme,
  onToggleTheme,
  updateResult,
  onUpdateResult,
  onSignOut,
}: SystemSyncViewProps) {
  const meta = getEmbeddedMeta();
  const [updaterState, setUpdaterState] = useState<{
    activeSha: string;
    shortSha: string;
    source: string;
    nativeVersion: number;
    isNative: boolean;
  } | null>(null);
  const [manifestInput, setManifestInput] = useState(getManifestUrl());
  const [apiInput, setApiInput] = useState(getApiBase());
  const [autoSync, setAutoSync] = useState(isAutoSyncEnabled());
  const [syncBusy, setSyncBusy] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [tables, setTables] = useState<Array<{ name: string; row_count: number; size_pretty: string }>>([]);
  const [dbSizeMb, setDbSizeMb] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void getUpdaterState().then(setUpdaterState);
    Promise.all([
      fetchAuditLogs(1, 10).catch(() => ({ items: [], total: 0 })),
      fetchDatabaseOverview().catch(() => ({ total_size_mb: 0, tables: [] })),
    ]).then(([aud, db]) => {
      setAuditLogs(aud.items);
      setAuditTotal(aud.total);
      setTables(db.tables.slice(0, 8));
      setDbSizeMb(db.total_size_mb);
      setLoading(false);
    });
  }, []);

  async function handleCheckUpdates() {
    setSyncBusy(true);
    setManifestUrl(manifestInput);
    const res = await checkAndApplyGitUpdate(true);
    onUpdateResult(res);
    const s = await getUpdaterState();
    setUpdaterState(s);
    setSyncBusy(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[var(--brass)]">
            01 // SYSTEM &amp; GIT AUTO-SYNC
          </div>
          <h1 className="font-serif-display text-2xl tracking-tight text-[var(--fg)]">
            Ledger &amp; Device Sync
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--fg)] rounded-[2px]"
            aria-label="Toggle Paper/Ink theme"
          >
            <SunMoon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="border border-[var(--vermilion)] bg-[var(--surface)] px-2.5 py-2 font-mono-data text-[10px] uppercase text-[var(--vermilion)] flex items-center gap-1 rounded-[2px]"
          >
            <LogOut className="w-3.5 h-3.5" /> Exit
          </button>
        </div>
      </div>

      <section>
        <SectionHeader
          index="01"
          title="Git Repository Auto-Updater"
          right={updaterState?.source.toUpperCase() || "EMBEDDED"}
        />
        <div className="border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-3 rounded-[2px]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 font-mono-data text-xs text-[var(--brass)]">
                <GitBranch className="w-3.5 h-3.5" />
                <span>{meta.repo}</span>
              </div>
              <div className="font-mono-data text-[11px] text-[var(--fg)] mt-1">
                Active Commit: {updaterState?.shortSha || meta.shortSha} (native v
                {updaterState?.nativeVersion || meta.nativeVersion})
              </div>
              <div className="font-mono-data text-[10px] text-[var(--fg-muted)] mt-0.5">
                {meta.commitMessage}
              </div>
            </div>
          </div>

          <label className="flex items-center justify-between pt-2 border-t border-[var(--border)] font-mono-data text-xs">
            <span>Auto-pull updates on launch</span>
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => {
                setAutoSync(e.target.checked);
                setAutoSyncEnabled(e.target.checked);
              }}
              className="w-4 h-4 accent-[#B79A5B]"
            />
          </label>

          <div className="space-y-1.5">
            <label className="block font-mono-data text-[10px] uppercase text-[var(--fg-muted)]">
              GitHub Release Manifest URL
            </label>
            <input
              type="url"
              value={manifestInput}
              onChange={(e) => setManifestInput(e.target.value)}
              className="w-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 font-mono-data text-[11px] text-[var(--fg)] rounded-[2px]"
            />
          </div>

          {updateResult ? (
            <div
              className={`border p-2.5 font-mono-data text-[11px] ${
                updateResult.status === "error"
                  ? "border-[var(--vermilion)] text-[var(--vermilion)]"
                  : updateResult.status === "ota_applied" || updateResult.status === "apk_available"
                    ? "border-[var(--verdigris)] text-[var(--verdigris)]"
                    : "border-[var(--border)] text-[var(--fg-muted)]"
              }`}
            >
              [{updateResult.status.toUpperCase()}] {updateResult.message}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={syncBusy}
              onClick={() => void handleCheckUpdates()}
              className="bg-[var(--brass)] text-[#0F1311] py-2 font-mono-data text-[10px] uppercase font-semibold flex items-center justify-center gap-1.5 rounded-[2px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncBusy ? "animate-spin" : ""}`} />
              {syncBusy ? "Syncing..." : "Pull Git Update"}
            </button>
            <button
              type="button"
              onClick={() => void downloadAndInstallApk(updateResult?.remote?.apkUrl)}
              className="border border-[var(--border)] py-2 font-mono-data text-[10px] uppercase text-[var(--fg)] flex items-center justify-center gap-1.5 rounded-[2px]"
            >
              <Download className="w-3.5 h-3.5 text-[var(--brass)]" />
              Latest APK
            </button>
          </div>

          {updaterState?.source === "ota_bundle" ? (
            <button
              type="button"
              onClick={() => void resetOtaBundle().then(() => getUpdaterState().then(setUpdaterState))}
              className="w-full border border-[var(--border)] py-1.5 font-mono-data text-[10px] uppercase text-[var(--fg-muted)]"
            >
              Revert to Embedded APK Bundle
            </button>
          ) : null}
        </div>
      </section>

      <section>
        <SectionHeader index="02" title="Operator &amp; API Endpoint" right={user.role.toUpperCase()} />
        <div className="border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2.5 font-mono-data text-xs rounded-[2px]">
          <div>
            <span className="text-[var(--fg-muted)]">{user.full_name}</span> · {user.email}
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              value={apiInput}
              onChange={(e) => setApiInput(e.target.value)}
              className="flex-1 border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] text-[var(--fg)] rounded-[2px]"
            />
            <button
              type="button"
              onClick={() => setApiBase(apiInput)}
              className="border border-[var(--brass)] px-3 py-1.5 text-[10px] uppercase text-[var(--brass)] rounded-[2px]"
            >
              Save
            </button>
          </div>
          <div className="text-[10px] text-[var(--fg-muted)]">
            Theme: {theme === "dark" ? "Compliance Room Dark (#0F1311)" : "Paper Ledger (#E9E4D6)"}
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          index="03"
          title="PostgreSQL Dataset Scale"
          right={`${dbSizeMb.toLocaleString("en-IN")} MB`}
        />
        {loading ? (
          <SkeletonRows count={4} />
        ) : (
          <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)] font-mono-data text-xs">
            {tables.map((t) => (
              <div key={t.name} className="px-3 py-2 flex items-center justify-between">
                <span className="text-[var(--fg)]">{t.name}</span>
                <span className="text-[var(--brass)] tabular-nums">
                  {t.row_count.toLocaleString("en-IN")} ({t.size_pretty})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader
          index="04"
          title="Audit Ledger"
          right={`${auditTotal.toLocaleString("en-IN")} rows`}
        />
        <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3 space-y-1 font-mono-data text-[11px]">
              <div className="flex justify-between text-[var(--brass)]">
                <span>{log.action}</span>
                <span className="text-[var(--fg-muted)]">{formatTimeAgo(log.occurred_at)}</span>
              </div>
              <div className="text-[10px] text-[var(--fg-muted)]">
                {log.actor_email} · {log.resource_type}/{log.resource_id}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
