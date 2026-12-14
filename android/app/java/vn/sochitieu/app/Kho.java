package vn.sochitieu.app;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Sổ chi tiêu, nằm trong vùng riêng của app trên điện thoại. */
final class Kho extends SQLiteOpenHelper {
    Kho(Context c) {
        super(c, "so.db", null, 1);
    }

    @Override
    public void onCreate(SQLiteDatabase d) {
        d.execSQL("CREATE TABLE khoan(id TEXT PRIMARY KEY, ngay TEXT NOT NULL, tien INTEGER NOT NULL, loai TEXT NOT NULL, nhom TEXT NOT NULL, ghiChu TEXT NOT NULL, tao TEXT NOT NULL)");
        d.execSQL("CREATE TABLE cai(k TEXT PRIMARY KEY, v TEXT NOT NULL)");
    }

    @Override
    public void onUpgrade(SQLiteDatabase d, int cu, int moi) {
    }

    String doc() throws JSONException {
        SQLiteDatabase d = getReadableDatabase();
        JSONArray ds = new JSONArray();
        try (Cursor c = d.rawQuery("SELECT id,ngay,tien,loai,nhom,ghiChu,tao FROM khoan", null)) {
            while (c.moveToNext()) {
                ds.put(new JSONObject().put("id", c.getString(0)).put("ngay", c.getString(1)).put("tien", c.getLong(2)).put("loai", c.getString(3))
                        .put("nhom", c.getString(4)).put("ghiChu", c.getString(5)).put("tao", c.getString(6)));
            }
        }
        JSONObject cai = new JSONObject();
        try (Cursor c = d.rawQuery("SELECT k,v FROM cai", null)) {
            while (c.moveToNext()) cai.put(c.getString(0), c.getString(1));
        }
        return new JSONObject().put("khoan", ds).put("cai", cai).toString();
    }

    /** Ghi nhiều khoản cùng lúc: được hết hoặc không khoản nào. */
    void ghi(String json) throws JSONException {
        JSONArray ds = new JSONArray(json);
        SQLiteDatabase d = getWritableDatabase();
        d.beginTransaction();
        try {
            for (int i = 0; i < ds.length(); i++) {
                JSONObject k = ds.getJSONObject(i);
                ContentValues v = new ContentValues();
                v.put("id", k.getString("id"));
                v.put("ngay", k.getString("ngay"));
                v.put("tien", k.getLong("tien"));
                v.put("loai", k.getString("loai"));
                v.put("nhom", k.optString("nhom"));
                v.put("ghiChu", k.optString("ghiChu"));
                v.put("tao", k.optString("tao"));
                d.insertWithOnConflict("khoan", null, v, SQLiteDatabase.CONFLICT_REPLACE);
            }
            d.setTransactionSuccessful();
        } finally {
            d.endTransaction();
        }
    }

    void xoa(String id) {
        getWritableDatabase().delete("khoan", "id=?", new String[]{id});
    }

    void ghiCai(String k, String v) {
        ContentValues c = new ContentValues();
        c.put("k", k);
        c.put("v", v);
        getWritableDatabase().insertWithOnConflict("cai", null, c, SQLiteDatabase.CONFLICT_REPLACE);
    }
}
