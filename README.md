# Sổ chi tiêu

App Android ghi chi tiêu cá nhân bằng tiếng Việt: gõ "cà phê 35k" là xong. Sổ chỉ nằm trong điện thoại, kho này không chứa số liệu chi tiêu của ai.

- `web/`: giao diện và phần tính toán
- `android/`: khung Android, nơi lưu sổ, phần tự cập nhật
- `cap-nhat/`: bản mới nhất cho app tự tải, có chữ ký
- `kiem-tra/`: bài kiểm tra

Cần có `../android-tools` (JDK 17 ở `jdk`, build-tools 36 ở `build-tools`, platform 36 ở `platform`) và `../so-chi-tieu-khoa` (khoá ký, không đưa lên đây).

    node --test kiem-tra/core.test.mjs     kiểm tra phần tính toán
    node dong-goi.mjs                      gộp giao diện, thử bằng node kiem-tra/may-chu.mjs
    node phat-hanh.mjs "ghi chú ngắn"      làm bản mới cho app tự tải, rồi commit và push cap-nhat/
    node dong-apk.mjs                      đóng file cài, chỉ cần khi đổi phần Android

Phông chữ Montserrat dùng giấy phép SIL OFL (`web/chu/OFL.txt`).

Tải app: https://github.com/nghia10303-bot/so-chi-tieu/releases/latest/download/so-chi-tieu.apk

File cài phải đăng ở mục Releases với đúng tên `so-chi-tieu.apk`. Đừng đưa link raw.githubusercontent.com: Chrome trên Android sẽ lưu thành file `.bin`, không cài được.
