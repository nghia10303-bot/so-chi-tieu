package vn.sochitieu.app;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.*;
import java.util.Base64;

public class ThuBanCai {
    static int qua = 0;
    static KeyPair khoa, khac;

    static void dung(String ten, boolean d) { if (!d) throw new AssertionError("HỎNG: " + ten); qua++; }
    interface Viec { void lam() throws Exception; }
    static void loi(String ten, Class<?> loai, Viec v) {
        try { v.lam(); } catch (Throwable e) { dung(ten + " (" + e + ")", loai.isInstance(e)); return; }
        throw new AssertionError("HỎNG, không báo lỗi: " + ten);
    }
    static byte[] ky(KeyPair k, String than) throws Exception {
        Signature s = Signature.getInstance("SHA256withECDSA"); s.initSign(k.getPrivate());
        byte[] b = than.getBytes(StandardCharsets.UTF_8); s.update(b);
        return (Base64.getEncoder().encodeToString(s.sign()) + "\n" + than).getBytes(StandardCharsets.UTF_8);
    }
    static String than(int so, byte[] n) throws Exception { return "so=" + so + "\nloi=1\ndai=" + n.length + "\ntep=ban-" + so + ".html\nma=" + BanCai.bam(n) + "\nghiChu=sửa = lỗi\n"; }
    static BanCai.BangKe bk(int so, byte[] n) throws Exception { return BanCai.docBangKe(ky(khoa, than(so, n)), khoa.getPublic().getEncoded()); }
    static byte[] nd(String s) { return s.getBytes(StandardCharsets.UTF_8); }

    public static void main(String[] a) throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC"); g.initialize(256); khoa = g.generateKeyPair(); khac = g.generateKeyPair();
        byte[] pub = khoa.getPublic().getEncoded(), n2 = nd("hai"), n3 = nd("ba"), n4 = nd("bốn");

        BanCai.BangKe b = bk(2, n2);
        dung("đọc bảng kê", b.so == 2 && b.loi == 1 && b.ghiChu.equals("sửa = lỗi") && b.apk.isEmpty());
        loi("chữ ký của người khác", SecurityException.class, () -> BanCai.docBangKe(ky(khac, than(2, n2)), pub));
        byte[] sua = ky(khoa, than(2, n2)); sua[sua.length - 3] ^= 1; loi("nội dung bị sửa", SecurityException.class, () -> BanCai.docBangKe(sua, pub));
        loi("trang lỗi 404", SecurityException.class, () -> BanCai.docBangKe(nd("<html>\n404"), pub));
        loi("rỗng", SecurityException.class, () -> BanCai.docBangKe(new byte[0], pub));
        loi("tên file trỏ ra ngoài", java.io.IOException.class, () -> BanCai.docBangKe(ky(khoa, than(2, n2).replace("ban-2", "../x")), pub));

        File d = Files.createTempDirectory("ban").toFile();
        BanCai c = new BanCai(d, 1);
        dung("ban đầu dùng bản gốc", c.chon() == 1 && c.doc(1) == null);
        loi("nội dung không khớp", SecurityException.class, () -> c.cat(b, n3));
        dung("từ chối rồi vẫn bản gốc", c.chon() == 1);
        c.cat(b, n2);
        dung("không tải lại bản đã có", !c.canTai(b));
        BanCai c2 = new BanCai(d, 1);
        dung("mở lại thì thử bản mới", c2.chon() == 2 && c2.dangThu(2) && new String(c2.doc(2), "UTF-8").equals("hai"));
        c2.xong(2);
        dung("thành bản chính", !c2.dangThu(2) && new BanCai(d, 1).chon() == 2 && new BanCai(d, 1).chon() == 2 && new BanCai(d, 1).chon() == 2);

        BanCai c3 = new BanCai(d, 1); c3.cat(bk(3, n3), n3);
        dung("thử lần 1", new BanCai(d, 1).chon() == 3); dung("thử lần 2", new BanCai(d, 1).chon() == 3);
        BanCai c4 = new BanCai(d, 1);
        dung("hai lần không mở được thì về bản cũ", c4.chon() == 2 && new String(c4.doc(2), "UTF-8").equals("hai"));
        dung("không tải lại bản hỏng", !c4.canTai(bk(3, n3))); dung("nhận bản sửa sau đó", c4.canTai(bk(4, n4)));
        c4.cat(bk(4, n4), n4); c4.chon(); c4.hong(4);
        dung("báo hỏng thì về ngay", c4.chon() == 2); c4.xong(4); dung("báo xong trễ không đổi gì", c4.chon() == 2);
        dung("file cài mới hơn thì dùng file cài", new BanCai(d, 9).chon() == 9);

        File e = Files.createTempDirectory("ban").toFile(); BanCai x = new BanCai(e, 1); x.cat(b, n2); x.chon(); x.xong(2);
        new File(e, "2.html").delete(); dung("mất file thì về bản gốc", new BanCai(e, 1).chon() == 1);
        Files.write(new File(e, "trang-thai").toPath(), new byte[]{0, 1, 2, '\\', 'u', 'z'}); dung("sổ trạng thái hỏng vẫn mở", new BanCai(e, 1).chon() == 1);
        loi("chặn file quá lớn", java.io.IOException.class, () -> BanCai.docHet(new java.io.ByteArrayInputStream(new byte[50]), 10));
        System.out.println("Qua " + qua + " kiểm tra");
    }
}
