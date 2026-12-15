import { Capacitor, registerPlugin } from "@capacitor/core";
import type { AppMeta, RemoteReleaseManifest, UpdateCheckResult } from "../types";

declare const __APP_META__: AppMeta;

interface GitUpdaterNativePlugin {
  getState(): Promise<{
    activeSha: string;
    embeddedSha: string;
    nativeVersion: number;
    source: "embedded" | "ota_bundle";
    manifestUrl: string;
  }>;
  checkAndSync(options: {
    manifestUrl: string;
    embeddedSha: string;
    embeddedNativeVersion: number;
    autoApplyOta: boolean;
  }): Promise<{
    status: "up_to_date" | "ota_applied" | "ota_available" | "apk_available" | "error";
    activeSha: string;
    source: "embedded" | "ota_bundle";
    message: string;
    remote?: RemoteReleaseManifest;
  }>;
  installApk(options: { apkUrl: string }): Promise<{ started: boolean; message: string }>;
  resetBundle(): Promise<{ reset: boolean }>;
}

const GitUpdaterNative = registerPlugin<GitUpdaterNativePlugin>("GitUpdater");

const STORAGE_MANIFEST_URL = "nexusguard_mobile_manifest_url";
const STORAGE_AUTO_SYNC = "nexusguard_mobile_auto_sync";

export function getEmbeddedMeta(): AppMeta {
  return __APP_META__;
}

export function getDefaultManifestUrl(): string {
  const meta = getEmbeddedMeta();
  return `https://github.com/${meta.repo}/releases/download/${meta.releaseTag}/manifest.json`;
}

export function getManifestUrl(): string {
  return localStorage.getItem(STORAGE_MANIFEST_URL) || getDefaultManifestUrl();
}

export function setManifestUrl(url: string): void {
  const trimmed = url.trim();
  if (trimmed) localStorage.setItem(STORAGE_MANIFEST_URL, trimmed);
  else localStorage.removeItem(STORAGE_MANIFEST_URL);
}

export function isAutoSyncEnabled(): boolean {
  const val = localStorage.getItem(STORAGE_AUTO_SYNC);
  return val === null ? true : val === "1";
}

export function setAutoSyncEnabled(enabled: boolean): void {
  localStorage.setItem(STORAGE_AUTO_SYNC, enabled ? "1" : "0");
}

export async function getUpdaterState(): Promise<{
  activeSha: string;
  shortSha: string;
  source: "embedded" | "ota_bundle" | "pwa";
  nativeVersion: number;
  isNative: boolean;
}> {
  const meta = getEmbeddedMeta();
  if (Capacitor.isNativePlatform()) {
    try {
      const s = await GitUpdaterNative.getState();
      const sha = s.activeSha || meta.commitSha;
      return {
        activeSha: sha,
        shortSha: sha === "local-dev" ? "local" : sha.slice(0, 7),
        source: s.source || "embedded",
        nativeVersion: s.nativeVersion || meta.nativeVersion,
        isNative: true,
      };
    } catch {
      // Fallback to embedded metadata
    }
  }
  return {
    activeSha: meta.commitSha,
    shortSha: meta.shortSha,
    source: Capacitor.isNativePlatform() ? "embedded" : "pwa",
    nativeVersion: meta.nativeVersion,
    isNative: Capacitor.isNativePlatform(),
  };
}

export async function checkAndApplyGitUpdate(autoApplyOta = true): Promise<UpdateCheckResult> {
  const meta = getEmbeddedMeta();
  const manifestUrl = getManifestUrl();
  const checkedAt = new Date().toISOString();

  if (Capacitor.isNativePlatform()) {
    try {
      const res = await GitUpdaterNative.checkAndSync({
        manifestUrl,
        embeddedSha: meta.commitSha,
        embeddedNativeVersion: meta.nativeVersion,
        autoApplyOta,
      });
      const sha = res.activeSha || meta.commitSha;
      return {
        status: res.status,
        activeSha: sha,
        activeShortSha: sha === "local-dev" ? "local" : sha.slice(0, 7),
        source: res.source,
        remote: res.remote,
        message: res.message,
        checkedAt,
      };
    } catch (err) {
      return {
        status: "error",
        activeSha: meta.commitSha,
        activeShortSha: meta.shortSha,
        source: "embedded",
        message: err instanceof Error ? err.message : "Native updater check failed",
        checkedAt,
      };
    }
  }

  // Web / PWA fallback: fetch remote manifest.json
  try {
    const resp = await fetch(`${manifestUrl}?t=${Date.now()}`, { cache: "no-store" });
    if (!resp.ok) {
      throw new Error(`Release manifest HTTP ${resp.status}`);
    }
    const remote = (await resp.json()) as RemoteReleaseManifest;
    const isNewer = Boolean(remote.commitSha && remote.commitSha !== meta.commitSha);
    return {
      status: isNewer ? "ota_available" : "up_to_date",
      activeSha: meta.commitSha,
      activeShortSha: meta.shortSha,
      source: "pwa",
      remote,
      message: isNewer
        ? `New git commit ready (${(remote.shortSha || remote.commitSha).slice(0, 7)}): ${remote.commitMessage || "Reload or install latest APK"}`
        : "Running latest release manifest.",
      checkedAt,
    };
  } catch (err) {
    return {
      status: "error",
      activeSha: meta.commitSha,
      activeShortSha: meta.shortSha,
      source: "pwa",
      message: err instanceof Error ? err.message : "Unable to reach GitHub release manifest",
      checkedAt,
    };
  }
}

export async function downloadAndInstallApk(apkUrl?: string): Promise<string> {
  const meta = getEmbeddedMeta();
  const target = apkUrl || `https://github.com/${meta.repo}/releases/download/${meta.releaseTag}/nexusguard-mobile.apk`;
  if (!Capacitor.isNativePlatform()) {
    window.open(target, "_blank", "noopener,noreferrer");
    return "Opened APK download in browser.";
  }
  const res = await GitUpdaterNative.installApk({ apkUrl: target });
  return res.message;
}

export async function resetOtaBundle(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await GitUpdaterNative.resetBundle();
  }
}
