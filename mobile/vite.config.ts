import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

function readGit(cmd: string, fallback: string): string {
  try {
    return execSync(cmd, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || fallback;
  } catch {
    return fallback;
  }
}

const commitSha = process.env.VITE_GIT_SHA || readGit("git rev-parse HEAD", "local-dev");
const shortSha = commitSha === "local-dev" ? "local" : commitSha.slice(0, 7);
const commitMessage =
  process.env.VITE_GIT_MESSAGE || readGit("git log -1 --pretty=%s", "Local NexusGuard mobile build");
const updatedAt = process.env.VITE_BUILD_TIME || new Date().toISOString();
const nativeVersion = Number(process.env.VITE_NATIVE_VERSION || "1");
const repoSlug = process.env.VITE_GITHUB_REPO || "LUZAYER/NexusGuard";
const releaseTag = process.env.VITE_RELEASE_TAG || "mobile-latest";

function emitReleaseManifest() {
  return {
    name: "nexusguard-release-manifest",
    writeBundle(options: { dir?: string }) {
      const outDir = options.dir || path.resolve(__dirname, "dist");
      const manifest = {
        appId: "xyz.luzayer.nexusguard.mobile",
        repo: repoSlug,
        releaseTag,
        commitSha,
        shortSha,
        commitMessage,
        updatedAt,
        nativeVersion,
        otaUrl: `https://github.com/${repoSlug}/releases/download/${releaseTag}/ota-bundle.zip`,
        apkUrl: `https://github.com/${repoSlug}/releases/download/${releaseTag}/nexusguard-mobile.apk`,
      };
      fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), emitReleaseManifest()],
  define: {
    __APP_META__: JSON.stringify({
      appId: "xyz.luzayer.nexusguard.mobile",
      repo: repoSlug,
      releaseTag,
      commitSha,
      shortSha,
      commitMessage,
      updatedAt,
      nativeVersion,
    }),
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    emptyOutDir: true,
  },
});
