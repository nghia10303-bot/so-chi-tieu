package vn.sochitieu.app;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.Properties;

/**
 * Giữ các bản giao diện tải từ mạng. Không dùng lớp nào của Android để thử được trên máy tính.
 * Bản mới tải về là bản thử: mở được thì thành bản chính, không mở được thì bỏ và quay về bản cũ.
 */
final class BanCai {
    static final int TOI_DA = 3_000_000;

    /** Bảng kê của bản mới nhất trên mạng, đã kiểm tra chữ ký. */
    static final class BangKe {
        int so, loi, dai;
        String tep, ma, ghiChu, apk;
    }

    private final File thuMuc;
    private final int goc;
    private final Properties tt = new Properties();

    /** goc: số của bản đóng sẵn trong file cài. */
    BanCai(File thuMuc, int goc) {
        this.thuMuc = thuMuc;
        this.goc = goc;
        thuMuc.mkdirs();
        try (InputStream i = new FileInputStream(new File(thuMuc, "trang-thai"))) {
            tt.load(i);
        } catch (IOException | IllegalArgumentException e) {
            tt.clear();
        }
        // File cài mới hơn bản đã tải thì dùng bản trong file cài.
        if (so("chinh") <= goc || !tep(so("chinh")).exists()) tt.remove("chinh");
        if (so("thu") <= chinh() || !tep(so("thu")).exists()) boThu();
    }

    private int so(String k) {
        try {
            return Integer.parseInt(tt.getProperty(k, "0"));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private void boThu() {
        tt.remove("thu");
        tt.remove("lan");
    }

    private int chinh() {
        return Math.max(goc, so("chinh"));
    }

    private void ghi(File f, byte[] b) throws IOException {
        File tam = new File(thuMuc, f.getName() + ".tam");
        try (FileOutputStream o = new FileOutputStream(tam)) {
            o.write(b);
            o.getFD().sync();
        }
        if (!tam.renameTo(f)) {
            f.delete();
            if (!tam.renameTo(f)) throw new IOException("Không ghi được " + f.getName());
        }
    }

    private void luu() throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        tt.store(o, null);
        ghi(new File(thuMuc, "trang-thai"), o.toByteArray());
    }

    private File tep(int so) {
        return new File(thuMuc, so + ".html");
    }

    /** Chọn bản để mở. Bản thử được mở tối đa hai lần mà chưa báo xong thì coi là hỏng. */
    synchronized int chon() throws IOException {
        int thu = so("thu");
        if (thu > 0) {
            if (so("lan") >= 2) hong(thu);
            else {
                tt.setProperty("lan", String.valueOf(so("lan") + 1));
                luu();
                return thu;
            }
        }
        return chinh();
    }

    /** Nội dung của một bản, hoặc null nếu đó là bản đóng sẵn trong file cài. */
    synchronized byte[] doc(int so) throws IOException {
        if (so == goc) return null;
        try (InputStream i = new FileInputStream(tep(so))) {
            return docHet(i, TOI_DA);
        }
    }

    synchronized boolean dangThu(int so) {
        return so > 0 && so == so("thu");
    }

    /** Giao diện báo đã mở được. */
    synchronized void xong(int so) throws IOException {
        if (!dangThu(so)) return;
        int cu = so("chinh");
        tt.setProperty("chinh", String.valueOf(so));
        boThu();
        luu();
        if (cu > 0 && cu != so) tep(cu).delete();
    }

    synchronized void hong(int so) throws IOException {
        if (!dangThu(so)) return;
        tt.setProperty("hong", String.valueOf(Math.max(so, so("hong"))));
        boThu();
        luu();
        tep(so).delete();
    }

    synchronized boolean canTai(BangKe b) {
        return b.so > Math.max(chinh(), Math.max(so("thu"), so("hong")));
    }

    /** Số của bản đã tải, đang chờ mở; 0 nếu không có. */
    synchronized int dangCho() {
        return so("thu");
    }

    synchronized void cat(BangKe b, byte[] noiDung) throws Exception {
        if (!canTai(b)) throw new IOException("Bản không mới hơn");
        if (noiDung.length != b.dai || !bam(noiDung).equals(b.ma)) throw new SecurityException("Nội dung không khớp bảng kê");
        int cu = so("thu");
        ghi(tep(b.so), noiDung);
        tt.setProperty("thu", String.valueOf(b.so));
        tt.setProperty("lan", "0");
        luu();
        if (cu > 0) tep(cu).delete();
    }

    /** Dòng đầu là chữ ký, phần còn lại là các dòng khoá=giá trị được ký. */
    static BangKe docBangKe(byte[] tho, byte[] khoa) throws Exception {
        int xuong = -1;
        for (int i = 0; i < tho.length && xuong < 0; i++) if (tho[i] == '\n') xuong = i;
        if (xuong < 0) throw new SecurityException("Bảng kê thiếu chữ ký");
        PublicKey k = KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(khoa));
        Signature s = Signature.getInstance("SHA256withECDSA");
        s.initVerify(k);
        s.update(tho, xuong + 1, tho.length - xuong - 1);
        boolean dung;
        try {
            dung = s.verify(Base64.getDecoder().decode(new String(tho, 0, xuong, StandardCharsets.US_ASCII).trim()));
        } catch (Exception e) {
            dung = false;
        }
        if (!dung) throw new SecurityException("Sai chữ ký");
        Map<String, String> m = new HashMap<>();
        for (String d : new String(tho, xuong + 1, tho.length - xuong - 1, StandardCharsets.UTF_8).split("\n")) {
            int b = d.indexOf('=');
            if (b > 0) m.put(d.substring(0, b), d.substring(b + 1).trim());
        }
        BangKe b = new BangKe();
        b.so = Integer.parseInt(m.get("so"));
        b.loi = Integer.parseInt(m.get("loi"));
        b.dai = Integer.parseInt(m.get("dai"));
        b.tep = m.get("tep");
        b.ma = m.get("ma");
        b.ghiChu = m.getOrDefault("ghiChu", "");
        b.apk = m.getOrDefault("apk", "");
        if (b.so <= 0 || b.dai <= 0 || b.dai > TOI_DA || b.ma == null || b.tep == null || !b.tep.matches("[a-z0-9-]+\\.html"))
            throw new IOException("Bảng kê sai");
        return b;
    }

    static String bam(byte[] b) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
        return s.toString();
    }

    static byte[] docHet(InputStream i, int toiDa) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        for (int n; (n = i.read(b)) > 0; ) {
            if (o.size() + n > toiDa) throw new IOException("File quá lớn");
            o.write(b, 0, n);
        }
        return o.toByteArray();
    }
}
