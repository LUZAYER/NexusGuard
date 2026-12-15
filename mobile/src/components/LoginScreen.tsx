import { useState } from "react";
import { RefreshCw, Server, ShieldCheck } from "lucide-react";
import { getApiBase, login, pingServer, setApiBase } from "../lib/api";
import type { AuthUser, UpdateCheckResult } from "../types";

interface LoginScreenProps {
  updateInfo: UpdateCheckResult | null;
  onSuccess: (user: AuthUser) => void;
}

const PRESETS = [
  { label: "Production", url: "https://nexusguard.luzayer.xyz" },
  { label: "Local / ADB", url: "http://127.0.0.1:8000" },
  { label: "Android Emu", url: "http://10.0.2.2:8000" },
];

export function LoginScreen({ updateInfo, onSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState("admin@sentinelflow.demo");
  const [password, setPassword] = useState("SentinelDemo#2026");
  const [apiUrl, setApiUrl] = useState(getApiBase());
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [pingStatus, setPingStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePing(targetUrl: string) {
    setPingStatus("Checking...");
    try {
      const saved = setApiBase(targetUrl);
      setApiUrl(saved);
      const res = await pingServer(saved);
      setPingStatus(`ONLINE (${res.latencyMs} ms)`);
    } catch (err) {
      setPingStatus(err instanceof Error ? `OFFLINE (${err.message})` : "OFFLINE");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      setApiBase(apiUrl);
      const res = await login(email.trim(), password);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg)] px-5 py-8 safe-top safe-bottom">
      <div className="space-y-6">
        <div className="border-b border-[var(--border)] pb-4 flex items-center justify-between">
          <div>
            <div className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[var(--brass)]">
              NEXUSGUARD // MOBILE COMMAND
            </div>
            <h1 className="font-serif-display text-3xl leading-[1.05] tracking-tight mt-1 text-[var(--fg)]">
              Field Compliance &amp; ATO Triage
            </h1>
          </div>
          <ShieldCheck className="w-6 h-6 text-[var(--brass)] stroke-[1.5]" />
        </div>

        <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
          Authorize against your NexusGuard engine to review 25,000 active cases, inspect 21.5M+ MFS
          transactions, and execute maker-checker case dispositions.
        </p>

        {updateInfo && updateInfo.status === "ota_applied" ? (
          <div className="border border-[var(--verdigris)] bg-[var(--surface)] px-3 py-2 font-mono-data text-[11px] text-[var(--verdigris)]">
            AUTO-SYNCED FROM GIT ({updateInfo.activeShortSha})
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono-data text-[10px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              Operator Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoCapitalize="none"
              autoCorrect="off"
              className="w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--fg)] font-mono-data focus:outline-none focus:border-[var(--brass)] rounded-[2px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-data text-[10px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              Passphrase
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--fg)] font-mono-data focus:outline-none focus:border-[var(--brass)] rounded-[2px]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "Admin", mail: "admin@sentinelflow.demo" },
              { label: "Analyst", mail: "tanvir.ahmed@sentinelflow.mfs.bd" },
              { label: "Manager", mail: "manager@sentinelflow.demo" },
            ].map((demo) => (
              <button
                key={demo.label}
                type="button"
                onClick={() => {
                  setEmail(demo.mail);
                  setPassword("SentinelDemo#2026");
                }}
                className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)] active:border-[var(--brass)] rounded-[2px]"
              >
                Use {demo.label}
              </button>
            ))}
          </div>

          {error ? (
            <div className="border border-[var(--vermilion)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--vermilion)] font-mono-data">
              [AUTH ERROR] {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-[var(--brass)] text-[#0F1311] py-3 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] active:opacity-90 disabled:opacity-50 rounded-[2px]"
          >
            {busy ? "Verifying Session..." : "Authorize Session"}
          </button>
        </form>

        <div className="border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setShowServerConfig((v) => !v)}
            className="w-full flex items-center justify-between text-left"
          >
            <span className="flex items-center gap-2 font-mono-data text-[11px] text-[var(--fg)]">
              <Server className="w-3.5 h-3.5 text-[var(--brass)] stroke-[1.5]" />
              <span>Endpoint: {apiUrl}</span>
            </span>
            <span className="font-mono-data text-[10px] uppercase text-[var(--brass)]">
              {showServerConfig ? "Hide" : "Configure"}
            </span>
          </button>

          {showServerConfig ? (
            <div className="pt-2 border-t border-[var(--border)] space-y-2.5">
              <div className="flex gap-1.5 flex-wrap">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setApiUrl(p.url);
                      void handlePing(p.url);
                    }}
                    className="border border-[var(--border)] px-2 py-1 font-mono-data text-[10px] text-[var(--fg-muted)] active:border-[var(--brass)] rounded-[2px]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://nexusguard.luzayer.xyz"
                  className="flex-1 border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs font-mono-data text-[var(--fg)] rounded-[2px]"
                />
                <button
                  type="button"
                  onClick={() => void handlePing(apiUrl)}
                  className="border border-[var(--brass)] px-3 py-2 font-mono-data text-[10px] uppercase text-[var(--brass)] flex items-center gap-1 rounded-[2px]"
                >
                  <RefreshCw className="w-3 h-3" /> Test
                </button>
              </div>
              {pingStatus ? (
                <div className="font-mono-data text-[10px] text-[var(--fg-muted)]">
                  Server check: {pingStatus}
                </div>
              ) : null}
              <div className="font-mono-data text-[10px] text-[var(--fg-muted)] leading-relaxed">
                USB phone tip: run <code className="text-[var(--brass)]">adb reverse tcp:8000 tcp:8000</code> and select Local / ADB, or enter your LAN IP (e.g. http://192.168.1.x:8000).
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="pt-6 border-t border-[var(--border)] flex items-center justify-between font-mono-data text-[10px] text-[var(--fg-muted)]">
        <span>SYNTHETIC MFS DATASET</span>
        <span>AUTO-SYNC: GITHUB MAIN</span>
      </div>
    </div>
  );
}
