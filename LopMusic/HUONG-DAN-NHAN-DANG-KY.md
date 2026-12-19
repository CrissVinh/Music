# Nhận đơn đăng ký từ website vào Google Sheets

Mất khoảng 5 phút, miễn phí, chỉ cần một tài khoản Google (Gmail).
Sau khi cài xong, mỗi đơn đăng ký trên website sẽ:

- tự thêm một dòng vào bảng tính Google Sheets của thầy;
- gửi một email báo về Gmail của thầy (có thể tắt).

## Các bước

1. Vào https://sheets.google.com và tạo một bảng tính trống, đặt tên là **Đăng ký Lớp Nhạc Thầy Tường**.
2. Trên menu chọn **Tiện ích mở rộng → Apps Script**.
3. Xóa hết mã có sẵn, rồi dán toàn bộ nội dung file `google-apps-script/Code.gs` vào. Bấm biểu tượng 💾 để lưu.
4. Ở thanh trên, chọn hàm **thuNghiem** rồi bấm **Chạy**. Google sẽ hỏi cấp quyền:
   chọn tài khoản → **Nâng cao** → **Đi tới … (không an toàn)** → **Cho phép**.
   (Cảnh báo này xuất hiện vì script do chính thầy tạo, chưa qua kiểm duyệt của Google.)
   Sau khi chạy, bảng tính sẽ có trang **Đăng ký** với một đơn thử, và Gmail nhận được email thử.
5. Bấm **Triển khai → Tùy chọn triển khai mới**:
   - Bấm ⚙️ chọn loại **Ứng dụng web**.
   - **Thực thi dưới dạng:** Tôi.
   - **Người có quyền truy cập:** Bất kỳ ai.
   - Bấm **Triển khai**, rồi sao chép **URL ứng dụng web** (có dạng `https://script.google.com/macros/s/…/exec`).
6. Mở file `js/main.js`, tìm dòng

   ```js
   formEndpoint: "",
   ```

   và dán URL vào giữa hai dấu ngoặc kép:

   ```js
   formEndpoint: "https://script.google.com/macros/s/…/exec",
   ```

7. Lưu file, mở lại website và thử gửi một đơn. Cửa sổ báo **“Đăng ký thành công!”** và đơn hiện trong bảng tính là xong.

## Ghi chú

- Muốn tắt email báo: trong Apps Script đổi `GUI_EMAIL_THONG_BAO = true` thành `false`, rồi **Triển khai → Quản lý triển khai → ✏️ → Phiên bản mới → Triển khai**.
- Mỗi lần sửa mã Apps Script, phải triển khai **phiên bản mới** thì thay đổi mới có hiệu lực (URL giữ nguyên).
- Khi chưa điền `formEndpoint`, website vẫn chạy: sau khi bấm gửi, người đăng ký được hướng dẫn gửi thông tin cho thầy qua SMS, Zalo hoặc gọi điện.
