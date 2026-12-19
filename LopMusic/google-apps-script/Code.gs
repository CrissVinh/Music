/**
 * Lớp Nhạc Thầy Tường – nhận đơn đăng ký từ website vào Google Sheets
 * Cách cài đặt: xem file HUONG-DAN-NHAN-DANG-KY.md
 */

// true = gửi email báo cho thầy mỗi khi có đơn đăng ký mới (gửi về Gmail của tài khoản cài script)
const GUI_EMAIL_THONG_BAO = true;

const TEN_TRANG_TINH = "Đăng ký";
const COT = ["Thời gian", "Môn học", "Họ tên", "Số điện thoại", "Năm sinh", "Lịch học", "Ghi chú"];
const KHOA = ["thoiGian", "monHoc", "hoTen", "soDienThoai", "namSinh", "lichHoc", "ghiChu"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = layTrangTinh_();
    const p = (e && e.parameter) || {};
    const hang = KHOA.map((k) => String(p[k] || "").slice(0, 500));
    // Số điện thoại: thêm dấu ' để Google Sheets không bỏ số 0 ở đầu
    hang[3] = "'" + hang[3];
    sheet.appendRow(hang);

    if (GUI_EMAIL_THONG_BAO) {
      const noiDung = COT.map((c, i) => c + ": " + String(hang[i]).replace(/^'/, "")).join("\n");
      MailApp.sendEmail(
        Session.getEffectiveUser().getEmail(),
        "🎵 Đăng ký mới: " + p.hoTen + " – " + p.monHoc,
        noiDung + "\n\nXem tất cả đơn: " + SpreadsheetApp.getActiveSpreadsheet().getUrl()
      );
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function layTrangTinh_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(TEN_TRANG_TINH);
  if (!sheet) {
    sheet = ss.insertSheet(TEN_TRANG_TINH);
    sheet.appendRow(COT);
    sheet.getRange(1, 1, 1, COT.length).setFontWeight("bold").setBackground("#0b1a4a").setFontColor("#ffc93c");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/* Chạy hàm này 1 lần trong trình soạn thảo để cấp quyền và thử gửi */
function thuNghiem() {
  doPost({ parameter: {
    thoiGian: new Date().toLocaleString("vi-VN"), monHoc: "Piano", hoTen: "Học viên thử",
    soDienThoai: "0905123456", namSinh: "2014", lichHoc: "Thứ 7, 8h – 9h | Chủ nhật, 8h – 9h", ghiChu: "Đơn thử nghiệm",
  } });
}
