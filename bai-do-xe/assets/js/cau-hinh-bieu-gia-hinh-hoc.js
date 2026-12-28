/* Cấu hình bãi mẫu, biểu giá, cách tính màu lượt đỗ và hình học tuyến phố.
 * Dùng chung cho mô phỏng, sơ đồ 2D, app bảo vệ, bảng điều khiển. Không phụ thuộc DOM. */
window.BDX = window.BDX || {};
(function (B) {
  // Cấu hình đổi được trên thanh điều khiển (tương ứng cấu hình theo bãi trong hệ thống thật)
  B.cauHinh = {
    mienPhiPhut: 15,        // phút miễn phí đầu
    blockPhut: 60,          // độ dài một block
    giaBlock: 50000,        // giá mỗi block (đ)
    cheDo: 'QUY_DINH',      // chế độ vận hành: QUY_DINH (đúng quy định) | THUC_TE (theo thực tế bãi); đổi là có hiệu lực ngay
    nguon: 'BAO_VE',        // BAO_VE (nhân viên ghi) | CAMERA (giai đoạn camera)
    nguongDoPhut: 5,        // xe đỏ quá N phút mà bảo vệ ở xa ⇒ cảnh báo
    banKinhM: 25,           // khoảng cách coi là "đã tới xe" (rộng vì GPS sai số)
    leoThangPhut: 3,        // sau N + M phút ⇒ leo thang lên điều hành
    tamNhinM: 30,           // nhân viên chỉ tự thấy xe trong bán kính này
  };

  // Bãi mẫu dùng chung số với tab "Màn hình": 0–100 m hàng trên, 100–108 m khúc cua, 108–220 m hàng dưới.
  // Sơ đồ vẽ không đúng tỷ lệ tuyệt đối (hai hàng cùng bề ngang).
  B.tuyen = { dai: 220, cua1: 100, cua2: 108, trenY: 70, duoiY: 230, xDau: 60, xCua: 980, tamCua: { x: 980, y: 150 }, banKinhCua: 80 };
  B.doanVach = [
    { id: 'A', tu: 0, den: 40, sucChua: 9 }, { id: 'B', tu: 52, den: 97, sucChua: 10 },
    { id: 'C', tu: 110, den: 160, sucChua: 11 }, { id: 'D', tu: 172, den: 217, sucChua: 10 },
  ];
  B.viTriBot = 103;
  B.cameraM = [20, 75, 135, 195];

  /** Số tiền phải thu sau `phut` phút đỗ, theo biểu giá hiện hành. */
  B.phaiThu = function (phut) {
    var c = B.cauHinh;
    if (phut <= c.mienPhiPhut) return 0;
    return Math.ceil(phut / c.blockPhut) * c.giaBlock;
  };

  /** Màu lượt đỗ tính từ dữ liệu: chua | xanh | vang | do | ra. */
  B.mauXe = function (xe, bayGio) {
    if (xe.gioRa) return 'ra';
    if (!xe.ghiNhan) return 'chua';
    if (B.khongThuDuoc(xe)) return xe.daThu > 0 ? 'vang' : 'ngoai'; // chế độ đúng quy định: ngoài vạch không bao giờ "đỏ"
    var pt = B.phaiThu(B.phutDo(xe, bayGio));
    if (xe.daThu > 0 && xe.daThu >= pt) return 'vang';
    if (pt === 0) return 'xanh';
    return 'do';
  };
  /** Chế độ đúng quy định: xe ngoài vạch không có khoản phải thu (không đỏ, không cảnh báo, không thất thu).
   *  Chế độ theo thực tế bãi: xe ngoài vạch tính tiền như trong vạch, mỗi khoản gắn nhãn "ngoài vạch". */
  B.thucTe = function () { return B.cauHinh.cheDo === 'THUC_TE'; };
  B.khongThuDuoc = function (xe) { return !xe.doanId && !B.thucTe(); };
  /** Tổng tiền QR đang chờ ngân hàng báo của một xe. */
  B.tienDangCho = function (xe) { return xe.khoan.reduce(function (s, k) { return s + (k.trangThai === 'CHO' ? k.soTien : 0); }, 0); };
  B.phutDo = function (xe, bayGio) { return Math.max(0, (bayGio - xe.gioVao) / 60000); };
  B.maMau = { xanh: '#16a34a', vang: '#eab308', do: '#dc2626', chua: '#9ca3af', ra: '#d1d5db', ngoai: '#c4b5fd' };
  B.tenMau = { xanh: 'Đang miễn phí', vang: 'Đã thu', do: 'Chờ thu', chua: 'Chưa ghi nhận', ra: 'Đã ra', ngoai: 'Ngoài vạch' };

  /** Đoạn vạch chứa vị trí m, hoặc null nếu ngoài vạch. */
  B.doanTai = function (m) {
    for (var i = 0; i < B.doanVach.length; i++) {
      if (m >= B.doanVach[i].tu && m <= B.doanVach[i].den) return B.doanVach[i];
    }
    return null;
  };

  /** Điểm trên tuyến tại mét m, lệch `lech` px theo pháp tuyến hướng ra ngoài. Trả {x, y, goc}. */
  B.diem = function (m, lech) {
    var t = B.tuyen; lech = lech || 0;
    var rong = t.xCua - t.xDau;
    if (m <= t.cua1) return { x: t.xDau + m / t.cua1 * rong, y: t.trenY - lech, goc: 0 };
    if (m >= t.cua2) return { x: t.xDau + (t.dai - m) / (t.dai - t.cua2) * rong, y: t.duoiY + lech, goc: 180 };
    var th = (m - t.cua1) / (t.cua2 - t.cua1) * Math.PI, r = t.banKinhCua + lech;
    return { x: t.tamCua.x + r * Math.sin(th), y: t.tamCua.y - r * Math.cos(th), goc: th * 180 / Math.PI };
  };

  // Định dạng
  B.tien = function (n) { return (Math.round(n) || 0).toLocaleString('vi-VN') + ' đ'; };
  B.gio = function (ms) {
    var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  };
  B.thoiLuong = function (phut) {
    var p = Math.floor(phut), g = Math.floor(p / 60);
    return g > 0 ? g + ' giờ ' + (p % 60) + ' phút' : p + ' phút';
  };
  B.ngauNhien = function (a, b) { return a + Math.random() * (b - a); };
})(window.BDX);
