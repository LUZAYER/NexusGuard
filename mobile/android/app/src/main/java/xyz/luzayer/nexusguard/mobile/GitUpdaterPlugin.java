package xyz.luzayer.nexusguard.mobile;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;

@CapacitorPlugin(name = "GitUpdater")
public class GitUpdaterPlugin extends Plugin {
    public static final String PREFS_NAME = "nexusguard_ota";
    public static final String KEY_BUNDLE_DIR = "active_bundle_dir";
    public static final String KEY_ACTIVE_SHA = "active_sha";
    public static final String KEY_NATIVE_VER = "active_native_version";
    public static final String KEY_MANIFEST_URL = "manifest_url";

    private static final String DEFAULT_MANIFEST_URL =
        "https://github.com/LUZAYER/NexusGuard/releases/download/mobile-latest/manifest.json";

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    private long getCurrentVersionCode() {
        try {
            PackageInfo info = getContext()
                .getPackageManager()
                .getPackageInfo(getContext().getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return info.getLongVersionCode();
            }
            return info.versionCode;
        } catch (Exception e) {
            return 1L;
        }
    }

    @PluginMethod
    public void getState(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        long nativeVer = getCurrentVersionCode();
        String bundleDir = prefs.getString(KEY_BUNDLE_DIR, null);
        long savedNativeVer = prefs.getLong(KEY_NATIVE_VER, nativeVer);
        boolean hasOta = bundleDir != null && savedNativeVer == nativeVer && new File(bundleDir, "index.html").exists();

        JSObject ret = new JSObject();
        ret.put("activeSha", hasOta ? prefs.getString(KEY_ACTIVE_SHA, "embedded") : "embedded");
        ret.put("embeddedSha", "embedded");
        ret.put("nativeVersion", nativeVer);
        ret.put("source", hasOta ? "ota_bundle" : "embedded");
        ret.put("manifestUrl", prefs.getString(KEY_MANIFEST_URL, DEFAULT_MANIFEST_URL));
        call.resolve(ret);
    }

    @PluginMethod
    public void checkAndSync(PluginCall call) {
        String manifestUrl = call.getString("manifestUrl", DEFAULT_MANIFEST_URL);
        String embeddedSha = call.getString("embeddedSha", "local-dev");
        boolean autoApplyOta = call.getBoolean("autoApplyOta", true);

        executor.execute(() -> {
            try {
                SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                prefs.edit().putString(KEY_MANIFEST_URL, manifestUrl).apply();

                long localNativeVer = getCurrentVersionCode();
                String currentActiveSha = prefs.getString(KEY_ACTIVE_SHA, embeddedSha);
                String activeDir = prefs.getString(KEY_BUNDLE_DIR, null);
                long savedNative = prefs.getLong(KEY_NATIVE_VER, localNativeVer);
                boolean hasValidOta = activeDir != null && savedNative == localNativeVer && new File(activeDir, "index.html").exists();
                if (!hasValidOta) {
                    currentActiveSha = embeddedSha;
                }

                String jsonText = httpGetText(manifestUrl);
                JSONObject manifest = new JSONObject(jsonText);
                String remoteSha = manifest.optString("commitSha", "");
                String shortSha = manifest.optString("shortSha", remoteSha.length() >= 7 ? remoteSha.substring(0, 7) : remoteSha);
                String commitMessage = manifest.optString("commitMessage", "Git repository update");
                long remoteNativeVer = manifest.optLong("nativeVersion", localNativeVer);
                String otaUrl = manifest.optString("otaUrl", "");

                JSObject remoteJs = JSObject.fromJSONObject(manifest);
                JSObject ret = new JSObject();
                ret.put("remote", remoteJs);

                if (remoteNativeVer > localNativeVer) {
                    ret.put("status", "apk_available");
                    ret.put("activeSha", currentActiveSha);
                    ret.put("source", hasValidOta ? "ota_bundle" : "embedded");
                    ret.put("message", "New Android build ready (" + shortSha + "): " + commitMessage);
                    call.resolve(ret);
                    return;
                }

                if (!remoteSha.isEmpty() && !remoteSha.equals(currentActiveSha)) {
                    if (!autoApplyOta || otaUrl.isEmpty()) {
                        ret.put("status", "ota_available");
                        ret.put("activeSha", currentActiveSha);
                        ret.put("source", hasValidOta ? "ota_bundle" : "embedded");
                        ret.put("message", "Git update available (" + shortSha + "): " + commitMessage);
                        call.resolve(ret);
                        return;
                    }

                    File newDir = downloadAndUnpackBundle(otaUrl, remoteSha);
                    prefs.edit()
                        .putString(KEY_BUNDLE_DIR, newDir.getAbsolutePath())
                        .putString(KEY_ACTIVE_SHA, remoteSha)
                        .putLong(KEY_NATIVE_VER, localNativeVer)
                        .apply();

                    ret.put("status", "ota_applied");
                    ret.put("activeSha", remoteSha);
                    ret.put("source", "ota_bundle");
                    ret.put("message", "Updated to git " + shortSha + ": " + commitMessage);
                    call.resolve(ret);

                    getBridge().getActivity().runOnUiThread(() ->
                        getBridge().setServerBasePath(newDir.getAbsolutePath())
                    );
                    return;
                }

                ret.put("status", "up_to_date");
                ret.put("activeSha", currentActiveSha);
                ret.put("source", hasValidOta ? "ota_bundle" : "embedded");
                ret.put("message", "Up to date with git (" + shortSha + ").");
                call.resolve(ret);
            } catch (Exception e) {
                JSObject ret = new JSObject();
                ret.put("status", "error");
                ret.put("activeSha", embeddedSha);
                ret.put("source", "embedded");
                ret.put("message", e.getMessage() != null ? e.getMessage() : "Sync failed");
                call.resolve(ret);
            }
        });
    }

    @PluginMethod
    public void installApk(PluginCall call) {
        String apkUrl = call.getString("apkUrl", "");
        if (apkUrl == null || apkUrl.isEmpty()) {
            call.reject("Missing apkUrl");
            return;
        }
        executor.execute(() -> {
            try {
                File updatesDir = new File(getContext().getCacheDir(), "updates");
                if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                    throw new IOException("Cannot create updates cache folder");
                }
                File apkFile = new File(updatesDir, "nexusguard-mobile.apk");
                httpDownloadToFile(apkUrl, apkFile);

                Uri contentUri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    apkFile
                );
                Intent intent = new Intent(Intent.ACTION_VIEW);
                intent.setDataAndType(contentUri, "application/vnd.android.package-archive");
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getContext().startActivity(intent);

                JSObject ret = new JSObject();
                ret.put("started", true);
                ret.put("message", "Downloaded APK and launched Android installer.");
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("APK download/install failed: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void resetBundle(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().remove(KEY_BUNDLE_DIR).remove(KEY_ACTIVE_SHA).apply();
        getBridge().getActivity().runOnUiThread(() -> getBridge().setServerAssetPath("public"));
        JSObject ret = new JSObject();
        ret.put("reset", true);
        call.resolve(ret);
    }

    private File downloadAndUnpackBundle(String zipUrl, String sha) throws IOException {
        File otaRoot = new File(getContext().getFilesDir(), "ota");
        if (!otaRoot.exists() && !otaRoot.mkdirs()) {
            throw new IOException("Cannot create OTA root");
        }
        String safeSha = sha.replaceAll("[^a-zA-Z0-9_-]", "");
        File tmpZip = new File(getContext().getCacheDir(), "ota-" + safeSha + ".zip");
        httpDownloadToFile(zipUrl, tmpZip);

        File tmpDir = new File(otaRoot, safeSha + ".tmp");
        deleteRecursive(tmpDir);
        if (!tmpDir.mkdirs()) {
            throw new IOException("Cannot create OTA staging folder");
        }

        String canonicalDestPrefix = tmpDir.getCanonicalPath() + File.separator;
        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(tmpZip.toURI().toURL().openStream()))) {
            ZipEntry entry;
            byte[] buffer = new byte[8192];
            while ((entry = zis.getNextEntry()) != null) {
                File outFile = new File(tmpDir, entry.getName());
                if (!outFile.getCanonicalPath().startsWith(canonicalDestPrefix)) {
                    throw new IOException("Blocked invalid zip path: " + entry.getName());
                }
                if (entry.isDirectory()) {
                    if (!outFile.exists() && !outFile.mkdirs()) {
                        throw new IOException("Cannot create dir: " + outFile);
                    }
                } else {
                    File parent = outFile.getParentFile();
                    if (parent != null && !parent.exists() && !parent.mkdirs()) {
                        throw new IOException("Cannot create parent dir: " + parent);
                    }
                    try (BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(outFile))) {
                        int count;
                        while ((count = zis.read(buffer)) != -1) {
                            bos.write(buffer, 0, count);
                        }
                    }
                }
                zis.closeEntry();
            }
        } finally {
            //noinspection ResultOfMethodCallIgnored
            tmpZip.delete();
        }

        File indexFile = new File(tmpDir, "index.html");
        if (!indexFile.exists()) {
            deleteRecursive(tmpDir);
            throw new IOException("Invalid OTA bundle: index.html missing");
        }

        File finalDir = new File(otaRoot, safeSha);
        deleteRecursive(finalDir);
        if (!tmpDir.renameTo(finalDir)) {
            throw new IOException("Failed to finalize OTA bundle directory");
        }
        return finalDir;
    }

    private String httpGetText(String rawUrl) throws IOException {
        HttpURLConnection conn = openFollowingRedirects(rawUrl, 5);
        try (InputStream in = conn.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
            return out.toString(StandardCharsets.UTF_8.name());
        } finally {
            conn.disconnect();
        }
    }

    private void httpDownloadToFile(String rawUrl, File dest) throws IOException {
        HttpURLConnection conn = openFollowingRedirects(rawUrl, 5);
        try (InputStream in = conn.getInputStream(); BufferedOutputStream out = new BufferedOutputStream(new FileOutputStream(dest))) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
        } finally {
            conn.disconnect();
        }
    }

    private HttpURLConnection openFollowingRedirects(String rawUrl, int maxRedirects) throws IOException {
        String current = rawUrl;
        for (int i = 0; i <= maxRedirects; i++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(current).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("User-Agent", "NexusGuard-Android-Updater/1.0");
            int code = conn.getResponseCode();
            if (code >= 300 && code < 400) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) {
                    throw new IOException("Redirect without Location header");
                }
                current = loc;
                continue;
            }
            if (code >= 400) {
                conn.disconnect();
                throw new IOException("HTTP " + code + " fetching " + current);
            }
            return conn;
        }
        throw new IOException("Too many redirects");
    }

    private static void deleteRecursive(File target) {
        if (target == null || !target.exists()) return;
        File[] children = target.listFiles();
        if (children != null) {
            for (File child : children) {
                deleteRecursive(child);
            }
        }
        //noinspection ResultOfMethodCallIgnored
        target.delete();
    }
}
