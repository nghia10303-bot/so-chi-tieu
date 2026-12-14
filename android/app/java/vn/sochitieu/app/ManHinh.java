package vn.sochitieu.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.Log;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Khung Android: mở giao diện nằm sẵn trong máy, lưu sổ, chọn file và nhận bản mới. */
public class ManHinh extends Activity {
    private static final String NHA = "https://appassets.androidplatform.net/"; // tên miền Google dành riêng cho file trong máy, không ra mạng
    private static final int CHON_LUU = 1, CHON_MO = 2;
    private static final long CHO_MO = 15_000, NGHI_KIEM_TRA = 30 * 60_000L;

    private final Handler tay = new Handler(Looper.getMainLooper());
    private final ExecutorService nen = Executors.newSingleThreadExecutor();
    private FrameLayout khung;
    private WebView web;
    private Kho kho;
    private BanCai ban;
    private SharedPreferences nho;
    private volatile int dangMo;
    private volatile long lanKiemTra;
    private volatile String apkMoi = "";
    private boolean daHien;
    private byte[] choLuu;
    private String viecLuu = "";
    private ConnectivityManager.NetworkCallback ngheMang;
    private volatile JSONObject le = new JSONObject();

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Thread.UncaughtExceptionHandler cu = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            ghiLoi("Sập: " + Log.getStackTraceString(e));
            if (cu != null) cu.uncaughtException(t, e);
        });
        nho = getSharedPreferences("app", MODE_PRIVATE);
        kho = new Kho(this);
        ban = new BanCai(new File(getFilesDir(), "ban"), CauHinh.SO_BAN);

        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        getWindow().setNavigationBarContrastEnforced(false);
        khung = new FrameLayout(this);
        khung.setBackgroundColor(getColor(R.color.muc));
        setContentView(khung);
        khung.setOnApplyWindowInsetsListener((v, i) -> {
            datLe(i);
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeSystemWindowInsets();
        });
        taoWeb();
        moBan();
    }

    /** Phần bị thanh hệ thống che thì báo cho giao diện chừa chỗ; bàn phím thì co hẳn khung lại. */
    private void datLe(WindowInsets i) {
        int tren, duoi, trai, phai, phim;
        if (Build.VERSION.SDK_INT >= 30) {
            Insets h = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            tren = h.top;
            duoi = h.bottom;
            trai = h.left;
            phai = h.right;
            phim = i.getInsets(WindowInsets.Type.ime()).bottom;
        } else {
            tren = i.getSystemWindowInsetTop();
            duoi = i.getStableInsetBottom();
            trai = i.getSystemWindowInsetLeft();
            phai = i.getSystemWindowInsetRight();
            phim = i.getSystemWindowInsetBottom() > duoi ? i.getSystemWindowInsetBottom() : 0;
        }
        khung.setPadding(trai, 0, phai, phim);
        float d = getResources().getDisplayMetrics().density;
        try {
            le = new JSONObject().put("tren", tren / d).put("duoi", phim > 0 ? 0 : duoi / d);
        } catch (JSONException e) {
            return;
        }
        bao("le", le);
    }

    @SuppressLint({"SetJavaScriptEnabled"})
    private void taoWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.muc));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Cau(), "May");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return traFile(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().equals(NHA);
            }

            @Override
            public void onPageFinished(WebView v, String u) {
                bao("le", le);
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                ghiLoi("Phần hiển thị bị tắt, didCrash=" + d.didCrash());
                khung.removeView(v);
                v.destroy();
                taoWeb();
                moBan();
                return true;
            }
        });
        khung.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void moBan() {
        try {
            dangMo = ban.chon();
        } catch (IOException e) {
            ghiLoi("Chọn bản: " + e);
            dangMo = CauHinh.SO_BAN;
        }
        tay.removeCallbacks(boBanHong);
        if (daHien && ban.dangThu(dangMo)) tay.postDelayed(boBanHong, CHO_MO);
        web.loadUrl(NHA);
    }

    private final Runnable boBanHong = () -> {
        if (!ban.dangThu(dangMo)) return;
        ghiLoi("Bản " + dangMo + " không mở được, quay về bản cũ");
        try {
            ban.hong(dangMo);
        } catch (IOException e) {
            ghiLoi("Bỏ bản hỏng: " + e);
        }
        moBan();
    };

    private WebResourceResponse traFile(Uri u) {
        String p = u.getPath() == null ? "" : u.getPath();
        try {
            if (NHA.startsWith(u.getScheme() + "://" + u.getHost() + "/")) {
                if (p.equals("/")) {
                    byte[] b = ban.doc(dangMo);
                    InputStream i = b == null ? getAssets().open("trang.html") : new ByteArrayInputStream(b);
                    return tra("text/html", "utf-8", i);
                }
                if (p.matches("/chu/[a-z]+\\.woff2")) return tra("font/woff2", null, getAssets().open(p.substring(5)));
            }
        } catch (IOException e) {
            ghiLoi("Đọc " + p + ": " + e);
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse tra(String loai, String ma, InputStream i) {
        return new WebResourceResponse(loai, ma, i);
    }

    private void bao(String ten, JSONObject d) {
        tay.post(() -> {
            if (web != null) web.evaluateJavascript("window.tuMay&&tuMay(" + JSONObject.quote(ten) + "," + d + ")", null);
        });
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.quayLai&&quayLai())", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onStart() {
        super.onStart();
        daHien = true;
        web.onResume();
        if (ban.dangThu(dangMo)) tay.postDelayed(boBanHong, CHO_MO);
        // Vừa mở app hoặc vừa có mạng lại thì xem có bản mới không.
        ngheMang = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network n) {
                if (System.currentTimeMillis() - lanKiemTra > NGHI_KIEM_TRA) nen.execute(() -> kiemTra(false));
            }
        };
        getSystemService(ConnectivityManager.class).registerDefaultNetworkCallback(ngheMang);
    }

    @Override
    protected void onStop() {
        getSystemService(ConnectivityManager.class).unregisterNetworkCallback(ngheMang);
        tay.removeCallbacks(boBanHong); // rời app sớm không phải là bản hỏng
        web.onPause();
        super.onStop();
        daHien = false;
    }

    @Override
    protected void onDestroy() {
        tay.removeCallbacksAndMessages(null);
        nen.shutdown();
        khung.removeView(web);
        web.destroy();
        web = null;
        kho.close();
        super.onDestroy();
    }

    /* ---- Nhận bản mới ---- */

    private String diaChi() {
        return nho.getString("diaChi", CauHinh.DIA_CHI);
    }

    /** nguoiBam: người dùng tự bấm kiểm tra thì luôn trả lời; app tự kiểm tra thì chỉ báo khi có bản mới. */
    private void kiemTra(boolean nguoiBam) {
        String tt;
        BanCai.BangKe b = null;
        try {
            b = BanCai.docBangKe(tai("moi.txt?t=" + System.currentTimeMillis() / 60_000, 8192), Base64.decode(CauHinh.KHOA, Base64.DEFAULT));
            lanKiemTra = System.currentTimeMillis();
            if (b.loi > CauHinh.LOI) {
                apkMoi = b.apk;
                tt = "loi";
            } else if (ban.canTai(b)) {
                ban.cat(b, tai(b.tep, BanCai.TOI_DA));
                tt = "tai";
            } else tt = ban.dangCho() == b.so && dangMo != b.so ? "tai" : "moi";
        } catch (SecurityException e) {
            tt = "sai";
            ghiLoi("Bản mới: " + e.getMessage());
        } catch (IOException e) {
            tt = "mang";
        } catch (Exception e) {
            tt = "sai";
            ghiLoi("Bản mới: " + e);
        }
        if (!nguoiBam && !tt.equals("tai") && !tt.equals("loi")) return;
        try {
            bao("capnhat", new JSONObject().put("tt", tt).put("so", b == null ? 0 : b.so).put("ghiChu", b == null ? "" : b.ghiChu));
        } catch (JSONException ignored) {
        }
    }

    private byte[] tai(String ten, int toiDa) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(diaChi() + ten).openConnection();
        try {
            c.setConnectTimeout(15_000);
            c.setReadTimeout(20_000);
            c.setUseCaches(false);
            c.setRequestProperty("User-Agent", "SoChiTieu");
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            try (InputStream i = c.getInputStream()) {
                return BanCai.docHet(i, toiDa);
            }
        } finally {
            c.disconnect();
        }
    }

    /* ---- File ---- */

    @Override
    protected void onActivityResult(int viec, int kq, Intent d) {
        super.onActivityResult(viec, kq, d);
        Uri u = d == null ? null : d.getData();
        if (kq != RESULT_OK || u == null) {
            choLuu = null;
            return;
        }
        byte[] b = choLuu;
        String ten = viecLuu;
        choLuu = null;
        nen.execute(() -> {
            JSONObject o = new JSONObject();
            try {
                if (viec == CHON_LUU) {
                    boolean duoc = false;
                    if (b != null) try (OutputStream r = getContentResolver().openOutputStream(u, "wt")) {
                        r.write(b);
                        duoc = true;
                    } catch (Exception e) {
                        ghiLoi("Lưu file: " + e);
                    }
                    bao("luu", o.put("viec", ten).put("duoc", duoc));
                } else {
                    try (InputStream i = getContentResolver().openInputStream(u)) {
                        o.put("chu", new String(BanCai.docHet(i, 30_000_000), StandardCharsets.UTF_8));
                    } catch (Exception e) {
                        ghiLoi("Mở file: " + e);
                        o.put("loi", "Không đọc được file này.");
                    }
                    bao("tep", o);
                }
            } catch (JSONException ignored) {
            }
        });
    }

    private void moChon(Intent i, int viec) {
        tay.post(() -> {
            try {
                startActivityForResult(i, viec);
            } catch (Exception e) {
                ghiLoi("Mở chỗ chọn file: " + e);
            }
        });
    }

    /* ---- Nhật ký lỗi, không có số liệu chi tiêu ---- */

    private synchronized void ghiLoi(String s) {
        File f = new File(getFilesDir(), "loi.txt");
        String cu = docLoi();
        String moi = new java.text.SimpleDateFormat("dd/MM HH:mm", java.util.Locale.US).format(new java.util.Date()) + " bản " + dangMo + ": " + s + "\n\n" + cu;
        try (FileOutputStream o = new FileOutputStream(f)) {
            o.write(moi.substring(0, Math.min(moi.length(), 12_000)).getBytes(StandardCharsets.UTF_8));
        } catch (IOException ignored) {
        }
    }

    private synchronized String docLoi() {
        try (InputStream i = new FileInputStream(new File(getFilesDir(), "loi.txt"))) {
            return new String(BanCai.docHet(i, 100_000), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return "";
        }
    }

    /** Những việc giao diện được phép nhờ Android làm. */
    public final class Cau {
        @JavascriptInterface
        public String le() {
            return le.toString();
        }

        @JavascriptInterface
        public String doc() throws JSONException {
            return kho.doc();
        }

        @JavascriptInterface
        public void ghi(String json) throws JSONException {
            kho.ghi(json);
        }

        @JavascriptInterface
        public void xoa(String id) {
            kho.xoa(id);
        }

        @JavascriptInterface
        public void ghiCai(String k, String v) {
            kho.ghiCai(k, v);
        }

        @JavascriptInterface
        public void xong(int so) {
            tay.removeCallbacks(boBanHong);
            try {
                ban.xong(so);
            } catch (IOException e) {
                ghiLoi("Chốt bản: " + e);
            }
        }

        @JavascriptInterface
        public void rung() {
            tay.post(() -> {
                if (web != null) web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
            });
        }

        @JavascriptInterface
        public void hienBanPhim() {
            tay.post(() -> {
                if (web == null) return;
                web.requestFocus();
                ((InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE)).showSoftInput(web, 0);
            });
        }

        @JavascriptInterface
        public String thongTin() throws JSONException {
            return new JSONObject().put("tenApp", CauHinh.TEN_APP).put("diaChi", diaChi()).toString();
        }

        @JavascriptInterface
        public boolean datDiaChi(String d) {
            Uri u = Uri.parse(d);
            if (!"https".equals(u.getScheme()) || u.getHost() == null || u.getHost().isEmpty()) return false;
            nho.edit().putString("diaChi", d.endsWith("/") ? d : d + "/").apply();
            lanKiemTra = 0;
            return true;
        }

        @JavascriptInterface
        public void kiemTra() {
            nen.execute(() -> ManHinh.this.kiemTra(true));
        }

        @JavascriptInterface
        public void moLai() {
            tay.post(ManHinh.this::moBan);
        }

        @JavascriptInterface
        public void taiApp() {
            if (apkMoi.startsWith("https://")) moChon(new Intent(Intent.ACTION_VIEW, Uri.parse(apkMoi)), 0);
        }

        @JavascriptInterface
        public void luuFile(String viec, String ten, String loai, String b64) {
            byte[] b = Base64.decode(b64, Base64.DEFAULT);
            tay.post(() -> {
                choLuu = b;
                viecLuu = viec;
                moChon(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(loai).putExtra(Intent.EXTRA_TITLE, ten), CHON_LUU);
            });
        }

        @JavascriptInterface
        public void moFile() {
            moChon(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), CHON_MO);
        }

        @JavascriptInterface
        public void ghiLoi(String s) {
            ManHinh.this.ghiLoi(s);
        }

        @JavascriptInterface
        public void guiLoi() {
            String web = WebView.getCurrentWebViewPackage() == null ? "?" : WebView.getCurrentWebViewPackage().versionName;
            String chu = "Lỗi app Sổ chi tiêu\nBản " + dangMo + ", lõi " + CauHinh.TEN_APP + "\nMáy " + Build.MANUFACTURER + " " + Build.MODEL
                    + ", Android " + Build.VERSION.RELEASE + ", WebView " + web + "\n\n" + (docLoi().isEmpty() ? "Chưa ghi nhận lỗi nào." : docLoi());
            moChon(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, chu), "Gửi lỗi"), 0);
        }
    }
}
