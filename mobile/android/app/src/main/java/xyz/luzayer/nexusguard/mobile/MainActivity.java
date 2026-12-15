package xyz.luzayer.nexusguard.mobile;

import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.io.File;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GitUpdaterPlugin.class);
        super.onCreate(savedInstanceState);

        SharedPreferences prefs = getSharedPreferences(GitUpdaterPlugin.PREFS_NAME, MODE_PRIVATE);
        String activeBundleDir = prefs.getString(GitUpdaterPlugin.KEY_BUNDLE_DIR, null);
        long savedNativeVer = prefs.getLong(GitUpdaterPlugin.KEY_NATIVE_VER, -1L);
        long currentVer = readVersionCode();

        if (activeBundleDir != null && savedNativeVer == currentVer && new File(activeBundleDir, "index.html").exists()) {
            getBridge().setServerBasePath(activeBundleDir);
        }
    }

    private long readVersionCode() {
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return info.getLongVersionCode();
            }
            return info.versionCode;
        } catch (Exception e) {
            return 1L;
        }
    }
}
