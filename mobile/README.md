# NexusGuard Mobile Command (`mobile/`)

Standalone installable mobile app (native Android APK + PWA fallback) for **NexusGuard** (`#0F1311` Compliance Room aesthetic), built with Vite, React 19, TypeScript, Tailwind CSS, and Capacitor 7.

## Install on Your Phone

### Option 1: Install the Native Android APK (Built Locally or via GitHub Releases)
- Local debug APK (ready after `npm run apk:debug`):
  `mobile/android/app/build/outputs/apk/debug/app-debug.apk`
- Install via USB (`adb`) onto an attached Android phone:
  ```bash
  cd mobile
  npm run apk:install
  ```
- Or download `nexusguard-mobile.apk` directly on your phone from the rolling `mobile-latest` release at:
  `https://github.com/LUZAYER/NexusGuard/releases/tag/mobile-latest`

### Option 2: Install as a Web App (PWA — Android Chrome / iOS Safari)
Run `npm run dev` or serve `mobile/dist/` over HTTPS, open it on your phone browser, and tap **Add to Home Screen**.

## Connecting Phone to Backend
On the Login screen -> **Endpoint -> Configure**:
- **Production**: `https://nexusguard.luzayer.xyz`
- **USB Phone (via ADB)**: run `adb reverse tcp:8000 tcp:8000` and select `http://127.0.0.1:8000`
- **Android Emulator**: `http://10.0.2.2:8000`
- **Physical Phone on Same Wi-Fi**: `http://<YOUR_PC_LAN_IP>:8000`

## Automatic Git Repo Updates (`mobile-latest`)
1. On every `git push` to `main` touching `mobile/**`, GitHub Actions ([`.github/workflows/mobile-auto-release.yml`](../.github/workflows/mobile-auto-release.yml)) automatically builds:
   - `ota-bundle.zip` + `manifest.json` (with the commit SHA & message)
   - `nexusguard-mobile.apk`
   and publishes them to the rolling GitHub Release tag `mobile-latest`.
2. Inside the installed Android app, [`GitUpdaterPlugin.java`](android/app/src/main/java/xyz/luzayer/nexusguard/mobile/GitUpdaterPlugin.java) automatically checks `manifest.json` on launch:
   - When a new commit changes the app bundle, it downloads & extracts `ota-bundle.zip` into internal app storage, points Capacitor's `Bridge.setServerBasePath(...)` to it, and reloads immediately without requiring an APK reinstall.
   - When `nativeVersion` increments, it prompts and launches Android's package installer for `nexusguard-mobile.apk`.
