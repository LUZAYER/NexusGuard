import { useCallback, useEffect, useState } from "react";
import { Activity, FolderKanban, GitBranch, Network, SearchCheck, SlidersHorizontal } from "lucide-react";
import { CasesView } from "./components/CasesView";
import { CommandView } from "./components/CommandView";
import { InspectView } from "./components/InspectView";
import { LoginScreen } from "./components/LoginScreen";
import { NetworkView } from "./components/NetworkView";
import { SystemSyncView } from "./components/SystemSyncView";
import { clearAuthSession, fetchDashboardBundle, getStoredToken, getStoredUser } from "./lib/api";
import {
  checkAndApplyGitUpdate,
  downloadAndInstallApk,
  getEmbeddedMeta,
  isAutoSyncEnabled,
} from "./lib/updater";
import type { AuthUser, DashboardSummary, NavTab, SystemStats, UpdateCheckResult } from "./types";

const TABS: Array<{ id: NavTab; label: string; Icon: typeof Activity }> = [
  { id: "command", label: "Command", Icon: Activity },
  { id: "cases", label: "Cases", Icon: FolderKanban },
  { id: "inspect", label: "Inspect", Icon: SearchCheck },
  { id: "network", label: "Graph", Icon: Network },
  { id: "system", label: "Sync", Icon: SlidersHorizontal },
];

export function App() {
  const [user, setUser] = useState<AuthUser | null>(() => (getStoredToken() ? getStoredUser() : null));
  const [tab, setTab] = useState<NavTab>("command");
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    localStorage.getItem("nexusguard_mobile_theme") === "light" ? "light" : "dark"
  );

  const [inspectTxn, setInspectTxn] = useState("TXN-982173");
  const [networkEntity, setNetworkEntity] = useState("WAL-5512");

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [dashError, setDashError] = useState<string | null>(null);

  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("dark", "light");
    html.classList.add(theme);
    localStorage.setItem("nexusguard_mobile_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!isAutoSyncEnabled()) return;
    void checkAndApplyGitUpdate(true).then(setUpdateResult);
  }, []);

  const loadDashboard = useCallback(async () => {
    setDashLoading(true);
    setDashError(null);
    try {
      const bundle = await fetchDashboardBundle();
      setSummary(bundle.summary);
      setStats(bundle.stats);
    } catch (err) {
      setDashError(err instanceof Error ? err.message : "Failed to load telemetry");
      if (!getStoredToken()) setUser(null);
    } finally {
      setDashLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadDashboard();
    }
  }, [user, loadDashboard]);

  if (!user) {
    return (
      <LoginScreen
        updateInfo={updateResult}
        onSuccess={(authUser) => {
          setUser(authUser);
          setTab("command");
        }}
      />
    );
  }

  const meta = getEmbeddedMeta();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--fg)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 safe-top flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-[var(--verdigris)]" />
          <span className="font-mono-data text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--fg)]">
            NexusGuard
          </span>
        </div>
        <button
          type="button"
          onClick={() => setTab("system")}
          className="flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono-data text-[10px] text-[var(--brass)] rounded-[2px]"
        >
          <GitBranch className="w-3 h-3" />
          <span>{updateResult?.activeShortSha || meta.shortSha}</span>
        </button>
      </header>

      {updateResult && (updateResult.status === "apk_available" || updateResult.status === "ota_applied") ? (
        <div className="border-b border-[var(--brass)] bg-[var(--surface)] px-4 py-2 flex items-center justify-between gap-2 font-mono-data text-[11px]">
          <span className="truncate text-[var(--brass)]">{updateResult.message}</span>
          {updateResult.status === "apk_available" ? (
            <button
              type="button"
              onClick={() => void downloadAndInstallApk(updateResult.remote?.apkUrl)}
              className="shrink-0 bg-[var(--brass)] text-[#0F1311] px-2 py-0.5 text-[10px] font-semibold uppercase"
            >
              Update APK
            </button>
          ) : null}
        </div>
      ) : null}

      <main className="flex-1 px-4 py-5 pb-24 max-w-xl w-full mx-auto">
        {tab === "command" ? (
          <CommandView
            summary={summary}
            stats={stats}
            loading={dashLoading}
            error={dashError}
            onRefresh={() => void loadDashboard()}
            onInspectTransaction={(code) => {
              setInspectTxn(code);
              setTab("inspect");
            }}
            onOpenCases={() => setTab("cases")}
          />
        ) : null}

        {tab === "cases" ? (
          <CasesView
            onInspectTransaction={(code) => {
              setInspectTxn(code);
              setTab("inspect");
            }}
          />
        ) : null}

        {tab === "inspect" ? (
          <InspectView
            initialTxnCode={inspectTxn}
            onOpenNetwork={(entity) => {
              setNetworkEntity(entity);
              setTab("network");
            }}
          />
        ) : null}

        {tab === "network" ? <NetworkView initialEntity={networkEntity} /> : null}

        {tab === "system" ? (
          <SystemSyncView
            user={user}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            updateResult={updateResult}
            onUpdateResult={setUpdateResult}
            onSignOut={() => {
              clearAuthSession();
              setUser(null);
            }}
          />
        ) : null}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] safe-bottom">
        <div className="max-w-xl mx-auto grid grid-cols-5">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`py-2.5 flex flex-col items-center gap-1 border-t-2 ${
                  active
                    ? "border-[var(--brass)] text-[var(--brass)] bg-[var(--bg)]"
                    : "border-transparent text-[var(--fg-muted)]"
                }`}
              >
                <Icon className="w-4 h-4 stroke-[1.5]" />
                <span className="font-mono-data text-[9px] uppercase tracking-[0.1em]">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
