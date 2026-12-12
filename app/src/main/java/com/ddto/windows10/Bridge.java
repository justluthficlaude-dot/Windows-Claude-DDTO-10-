package com.ddto.windows10;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.net.wifi.ScanResult;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Environment;
import android.os.StatFs;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** Jembatan JavaScript -> Android. Semua method mengembalikan string JSON {ok:true,...} atau {ok:false,err:"..."}. */
public class Bridge {
    private final Activity act;
    private final WebView web;
    private final Map<String, OutputStream> saves = new HashMap<>();
    private final Map<String, File> saveFiles = new HashMap<>();

    Bridge(Activity act, WebView web) {
        this.act = act;
        this.web = web;
    }

    // ---------- util ----------
    private static String ok(JSONObject o) {
        try { o.put("ok", true); } catch (Exception ignored) { }
        return o.toString();
    }

    private static String ok() { return ok(new JSONObject()); }

    private static String err(String m) {
        try { return new JSONObject().put("ok", false).put("err", m == null ? "Gagal" : m).toString(); }
        catch (Exception e) { return "{\"ok\":false}"; }
    }

    private File appsDir() {
        File d = new File(act.getFilesDir(), "apps");
        d.mkdirs();
        return d;
    }

    private static void deleteRec(File f) {
        File[] k = f.listFiles();
        if (k != null) for (File c : k) deleteRec(c);
        f.delete();
    }

    private static void copyRec(File a, File b) throws IOException {
        if (a.isDirectory()) {
            b.mkdirs();
            File[] k = a.listFiles();
            if (k != null) for (File c : k) copyRec(c, new File(b, c.getName()));
        } else {
            File p = b.getParentFile();
            if (p != null) p.mkdirs();
            try (InputStream in = new FileInputStream(a); OutputStream out = new FileOutputStream(b)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            }
        }
    }

    private static String readAll(File f, long max) throws IOException {
        try (InputStream in = new FileInputStream(f)) {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            long total = 0;
            while ((n = in.read(buf)) > 0 && total < max) {
                bo.write(buf, 0, n);
                total += n;
            }
            return new String(bo.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private void js(final String code) {
        act.runOnUiThread(() -> web.evaluateJavascript(code, null));
    }

    // ---------- info ----------
    @JavascriptInterface
    public String storageRoot() {
        try {
            JSONObject o = new JSONObject().put("path", Environment.getExternalStorageDirectory().getAbsolutePath());
            JSONArray extra = new JSONArray();
            File[] vols = new File("/storage").listFiles();
            if (vols != null) for (File v : vols) {
                String n = v.getName();
                if (!n.equals("emulated") && !n.equals("self") && v.isDirectory() && v.canRead())
                    extra.put(new JSONObject().put("name", n).put("path", v.getAbsolutePath()));
            }
            o.put("extra", extra);
            o.put("files", act.getFilesDir().getAbsolutePath());
            o.put("cache", act.getCacheDir().getAbsolutePath());
            return ok(o);
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String storageInfo() {
        try {
            StatFs s = new StatFs(Environment.getExternalStorageDirectory().getAbsolutePath());
            return ok(new JSONObject().put("total", s.getTotalBytes()).put("free", s.getAvailableBytes()));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String appVersion() {
        try {
            String v = act.getPackageManager().getPackageInfo(act.getPackageName(), 0).versionName;
            return ok(new JSONObject().put("version", v).put("android", Build.VERSION.RELEASE)
                .put("device", Build.MANUFACTURER + " " + Build.MODEL));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String batteryInfo() {
        try {
            Intent i = act.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (i == null) return err("tidak ada data");
            int level = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
            int scale = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
            int st = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
            boolean ch = st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL;
            return ok(new JSONObject().put("level", scale > 0 ? level * 100 / scale : level).put("charging", ch));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    // ---------- izin ----------
    @JavascriptInterface
    public String hasAllFiles() {
        boolean has;
        if (Build.VERSION.SDK_INT >= 30) has = Environment.isExternalStorageManager();
        else has = act.checkSelfPermission(Manifest.permission.READ_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
        try { return ok(new JSONObject().put("granted", has)); } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String requestAllFiles() {
        act.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 30) {
                    Intent i = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                        Uri.parse("package:" + act.getPackageName()));
                    try { act.startActivity(i); }
                    catch (Exception e) { act.startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION)); }
                } else {
                    act.requestPermissions(new String[]{Manifest.permission.READ_EXTERNAL_STORAGE,
                        Manifest.permission.WRITE_EXTERNAL_STORAGE}, 21);
                }
            } catch (Exception ignored) { }
        });
        return ok();
    }

    @JavascriptInterface
    public String requestLocation() {
        act.runOnUiThread(() -> act.requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION}, 22));
        return ok();
    }

    // ---------- file ----------
    @JavascriptInterface
    public String listDir(String path) {
        try {
            File[] fs = new File(path).listFiles();
            if (fs == null) return err("Tidak bisa membuka folder. Izinkan akses semua file di Pengaturan.");
            JSONArray a = new JSONArray();
            for (File f : fs) {
                a.put(new JSONObject().put("n", f.getName()).put("d", f.isDirectory())
                    .put("s", f.isDirectory() ? 0 : f.length()).put("m", f.lastModified()));
            }
            return ok(new JSONObject().put("items", a));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String readText(String path, double max) {
        try { return ok(new JSONObject().put("text", readAll(new File(path), (long) max))); }
        catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String writeText(String path, String text) {
        try {
            File f = new File(path);
            File p = f.getParentFile();
            if (p != null) p.mkdirs();
            try (OutputStream o = new FileOutputStream(f)) { o.write(text.getBytes(StandardCharsets.UTF_8)); }
            return ok();
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String mkdir(String path) {
        File f = new File(path);
        return f.exists() || f.mkdirs() ? ok() : err("Tidak bisa membuat folder");
    }

    @JavascriptInterface
    public String delete(String path) {
        try { deleteRec(new File(path)); return ok(); } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String rename(String from, String to) {
        File t = new File(to);
        if (t.exists()) return err("Nama sudah dipakai");
        return new File(from).renameTo(t) ? ok() : err("Gagal mengganti nama");
    }

    @JavascriptInterface
    public String copy(String from, String to) {
        try { copyRec(new File(from), new File(to)); return ok(); } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String move(String from, String to) {
        try {
            File a = new File(from), b = new File(to);
            if (!a.renameTo(b)) { copyRec(a, b); deleteRec(a); }
            return ok();
        } catch (Exception e) { return err(e.getMessage()); }
    }

    private static String mime(String path) {
        String ext = MimeTypeMap.getFileExtensionFromUrl(Uri.encode(path)).toLowerCase();
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return m == null ? "*/*" : m;
    }

    @JavascriptInterface
    public String openExternal(final String path) {
        act.runOnUiThread(() -> {
            try {
                Uri u = FileProvider.getUriForFile(act, act.getPackageName() + ".files", new File(path));
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(u, mime(path));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                act.startActivity(i);
            } catch (Exception e) {
                Toast.makeText(act, "Tidak ada aplikasi untuk membuka file ini", Toast.LENGTH_SHORT).show();
            }
        });
        return ok();
    }

    // ---------- simpan hasil dari mini-app (potongan base64) ----------
    @JavascriptInterface
    public String saveBegin(String name) {
        try {
            String clean = name.replaceAll("[\\\\/:*?\"<>|]", "_");
            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "DDTO");
            if (!dir.exists() && !dir.mkdirs() || !dir.canWrite()) {
                File alt = act.getExternalFilesDir(null);
                dir = new File(alt, "DDTO");
                dir.mkdirs();
            }
            File f = new File(dir, clean);
            int i = 2;
            String stem = clean, ext = "";
            int dot = clean.lastIndexOf('.');
            if (dot > 0) { stem = clean.substring(0, dot); ext = clean.substring(dot); }
            while (f.exists()) f = new File(dir, stem + " (" + (i++) + ")" + ext);
            String id = UUID.randomUUID().toString();
            saves.put(id, new FileOutputStream(f));
            saveFiles.put(id, f);
            return ok(new JSONObject().put("id", id));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String saveChunk(String id, String b64) {
        try {
            OutputStream o = saves.get(id);
            if (o == null) return err("sesi simpan tidak ada");
            o.write(Base64.decode(b64, Base64.DEFAULT));
            return ok();
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String saveEnd(String id) {
        try {
            OutputStream o = saves.remove(id);
            File f = saveFiles.remove(id);
            if (o != null) o.close();
            return ok(new JSONObject().put("path", f == null ? "" : f.getAbsolutePath()));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    // ---------- Wi-Fi asli ----------
    @JavascriptInterface
    public String wifiInfo() {
        try {
            JSONObject o = new JSONObject();
            WifiManager wm = (WifiManager) act.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            ConnectivityManager cm = (ConnectivityManager) act.getSystemService(Context.CONNECTIVITY_SERVICE);
            boolean wifi = false, internet = false, cell = false;
            Network n = cm.getActiveNetwork();
            NetworkCapabilities nc = n == null ? null : cm.getNetworkCapabilities(n);
            if (nc != null) {
                wifi = nc.hasTransport(NetworkCapabilities.TRANSPORT_WIFI);
                cell = nc.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR);
                internet = nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
            }
            boolean loc = act.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            o.put("enabled", wm.isWifiEnabled()).put("connected", wifi).put("internet", internet)
                .put("cellular", cell).put("locationGranted", loc);
            WifiInfo wi = wm.getConnectionInfo();
            if (wifi && wi != null) {
                String ssid = wi.getSSID();
                if (ssid != null) ssid = ssid.replace("\"", "");
                if (ssid == null || ssid.equals("<unknown ssid>")) ssid = "";
                int ip = wi.getIpAddress();
                String ips = (ip & 0xff) + "." + ((ip >> 8) & 0xff) + "." + ((ip >> 16) & 0xff) + "." + ((ip >> 24) & 0xff);
                o.put("ssid", ssid).put("rssi", wi.getRssi()).put("level", WifiManager.calculateSignalLevel(wi.getRssi(), 5))
                    .put("speed", wi.getLinkSpeed()).put("ip", ips);
            }
            return ok(o);
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String wifiScan() {
        try {
            WifiManager wm = (WifiManager) act.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            try { wm.startScan(); } catch (Exception ignored) { }
            JSONArray a = new JSONArray();
            if (act.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                Map<String, ScanResult> best = new LinkedHashMap<>();
                for (ScanResult r : wm.getScanResults()) {
                    if (r.SSID == null || r.SSID.isEmpty()) continue;
                    ScanResult old = best.get(r.SSID);
                    if (old == null || r.level > old.level) best.put(r.SSID, r);
                }
                for (ScanResult r : best.values()) {
                    String c = r.capabilities == null ? "" : r.capabilities;
                    a.put(new JSONObject().put("ssid", r.SSID).put("level", WifiManager.calculateSignalLevel(r.level, 5))
                        .put("secure", c.contains("WPA") || c.contains("WEP") || c.contains("SAE")));
                }
            }
            return ok(new JSONObject().put("list", a));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String openWifiSettings() {
        act.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 29) act.startActivity(new Intent(Settings.Panel.ACTION_INTERNET_CONNECTIVITY));
                else act.startActivity(new Intent(Settings.ACTION_WIFI_SETTINGS));
            } catch (Exception e) {
                try { act.startActivity(new Intent(Settings.ACTION_WIFI_SETTINGS)); } catch (Exception ignored) { }
            }
        });
        return ok();
    }

    // ---------- unduh + paket mini-app (.ddto) ----------
    @JavascriptInterface
    public void download(final String url, final String dest, final String id) {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                c.setInstanceFollowRedirects(true);
                int code = c.getResponseCode();
                if (code >= 400) throw new IOException("HTTP " + code);
                long total = c.getContentLengthLong();
                File f = new File(dest);
                File p = f.getParentFile();
                if (p != null) p.mkdirs();
                long got = 0, last = 0;
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) {
                    byte[] buf = new byte[65536];
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        out.write(buf, 0, n);
                        got += n;
                        long t = System.currentTimeMillis();
                        if (t - last > 200) {
                            last = t;
                            js("window.__dl&&window.__dl(" + JSONObject.quote(id) + "," + got + "," + total + ",false,\"\")");
                        }
                    }
                }
                js("window.__dl&&window.__dl(" + JSONObject.quote(id) + "," + got + "," + total + ",true,\"\")");
            } catch (Exception e) {
                js("window.__dl&&window.__dl(" + JSONObject.quote(id) + ",0,0,false," + JSONObject.quote(String.valueOf(e.getMessage())) + ")");
            }
        }).start();
    }

    private static void unzip(File zip, File dest) throws IOException {
        String root = dest.getCanonicalPath() + File.separator;
        try (ZipInputStream z = new ZipInputStream(new FileInputStream(zip))) {
            ZipEntry e;
            while ((e = z.getNextEntry()) != null) {
                File out = new File(dest, e.getName());
                if (!out.getCanonicalPath().startsWith(root)) throw new IOException("Paket tidak aman: " + e.getName());
                if (e.isDirectory()) { out.mkdirs(); continue; }
                File p = out.getParentFile();
                if (p != null) p.mkdirs();
                try (OutputStream o = new FileOutputStream(out)) {
                    byte[] buf = new byte[65536];
                    int n;
                    while ((n = z.read(buf)) > 0) o.write(buf, 0, n);
                }
            }
        }
    }

    private JSONObject describe(File dir) throws Exception {
        File mf = new File(dir, "manifest.json");
        JSONObject m = new JSONObject(readAll(mf, 200000));
        String entry = m.optString("entry", "index.html");
        m.put("dir", dir.getAbsolutePath());
        m.put("url", Uri.fromFile(new File(dir, entry)).toString());
        String icon = m.optString("icon", "");
        if (!icon.isEmpty() && new File(dir, icon).exists()) m.put("iconUrl", Uri.fromFile(new File(dir, icon)).toString());
        return m;
    }

    @JavascriptInterface
    public String installPackage(String path) {
        File tmp = null;
        try {
            tmp = new File(act.getCacheDir(), "pkg_" + System.nanoTime());
            tmp.mkdirs();
            unzip(new File(path), tmp);
            File mf = new File(tmp, "manifest.json");
            if (!mf.exists()) throw new IOException("manifest.json tidak ada di dalam paket");
            JSONObject m = new JSONObject(readAll(mf, 200000));
            String id = m.getString("id").replaceAll("[^A-Za-z0-9._-]", "_");
            File dest = new File(appsDir(), id);
            deleteRec(dest);
            if (!tmp.renameTo(dest)) { copyRec(tmp, dest); deleteRec(tmp); }
            return ok(new JSONObject().put("app", describe(dest)));
        } catch (Exception e) {
            if (tmp != null) deleteRec(tmp);
            return err(e.getMessage());
        }
    }

    @JavascriptInterface
    public String listApps() {
        try {
            JSONArray a = new JSONArray();
            File[] ds = appsDir().listFiles();
            if (ds != null) for (File d : ds) {
                if (!d.isDirectory() || !new File(d, "manifest.json").exists()) continue;
                try { a.put(describe(d)); } catch (Exception ignored) { }
            }
            return ok(new JSONObject().put("apps", a));
        } catch (Exception e) { return err(e.getMessage()); }
    }

    @JavascriptInterface
    public String uninstallApp(String id) {
        deleteRec(new File(appsDir(), id.replaceAll("[^A-Za-z0-9._-]", "_")));
        return ok();
    }

    // ---------- lain-lain ----------
    @JavascriptInterface
    public void toast(final String msg) {
        act.runOnUiThread(() -> Toast.makeText(act, msg, Toast.LENGTH_SHORT).show());
    }

    @JavascriptInterface
    public void exit() {
        act.runOnUiThread(act::finish);
    }
}
