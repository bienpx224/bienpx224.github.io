/* Lõi nghiệp vụ của mô phỏng: trạng thái, lượt đỗ, thu tiền, xe ra, nhật ký.
 * Tương ứng parking-service trong kiến trúc thật (rút gọn, chạy trong trình duyệt). */
(function (B) {
  var BIEN_DAU = ['30A', '30E', '30F', '30G', '30H', '30K', '29A', '29D', '51G', '88A', '99A'];
  var dem = 0;

  B.datLai = function () {
    var phu = document.getElementById('dt-lop-phu');
    if (phu) { phu.hidden = true; phu.innerHTML = ''; }
    if (B.ui) B.ui.lopPhu = null;
    var batDau = new Date(2026, 11, 18, 7, 30).getTime();
    B.tt = {
      bayGio: batDau, tocDo: 30, chay: true, xe: [], nhatKy: [], canhBao: [], khoanCho: {},
      thongKe: { qr: 0, tienMat: 0, thatThu: 0, luotThatThu: 0, thatThuNgoai: 0, ngoaiLe: 0, thuThucTe: 0, lot: 0, luot: 0, canHoan: 0 },
      baoVe: { ten: 'Nguyễn Văn An', m: B.viTriBot, mHienThi: B.viTriBot, nhieu: 0, dich: null, mucTieuTay: null, cheDo: 'CHAM', banDen: 0, viec: null, tuanTraVe: 210 },
      chonXeId: null, thongBao: null,
    };
    // Vài xe có sẵn để sơ đồ có đủ màu ngay khi mở trang
    [[7, 4, 0], [16, 12, 0], [30, 22, 0], [60, 40, 50000], [84, 9, 0], [120, 75, 100000], [140, 18, 0], [185, 33, 50000], [205, 66, 50000]]
      .forEach(function (s) {
        var xe = B.taoXe(s[0], batDau - s[1] * 60000);
        xe.roiLuc = batDau + B.ngauNhien(12, 70) * 60000;
        B.ghiNhan(xe, 'BAO_VE', batDau - s[1] * 60000, true);
        if (s[2]) { xe.daThu = s[2]; B.tt.thongKe.tienMat += s[2]; }
      });
    B.ghi('he-thong', 'Bắt đầu ca sáng 07:30 · bãi mẫu 220 m, 4 đoạn vạch, ' + B.sucChua() + ' chỗ.');
  };

  B.sucChua = function () { return B.doanVach.reduce(function (s, d) { return s + d.sucChua; }, 0); };
  B.timXe = function (id) { return B.tt.xe.find(function (x) { return x.id === id; }); };

  B.bienSo = function () {
    var dau = BIEN_DAU[Math.floor(Math.random() * BIEN_DAU.length)];
    var so = String(Math.floor(B.ngauNhien(10000, 99999)));
    return dau + '-' + so.slice(0, 3) + '.' + so.slice(3);
  };

  /** Xe xuất hiện thật trên đường (hệ thống chưa biết cho tới khi ghi nhận). */
  B.taoXe = function (m, gioThucVao) {
    var doan = B.doanTai(m);
    var r = Math.random();
    var duKien = r < 0.3 ? B.ngauNhien(5, 14) : (r < 0.8 ? B.ngauNhien(20, 90) : B.ngauNhien(90, 180));
    var xe = {
      id: 'x' + (++dem), ma: 'L' + String(1000 + dem), bienSo: B.bienSo(), m: m, doanId: doan ? doan.id : null,
      gioThucVao: gioThucVao, roiLuc: gioThucVao + duKien * 60000, ghiNhan: false, gioVao: null, gioRa: null,
      nguon: null, daThu: 0, khoan: [], ngoaiLe: false, seTraTruoc: Math.random() < 0.4, doTu: null,
      cb1: false, cb2: false, daToi: false, camThayLuc: gioThucVao + 60000, lichSu: [],
    };
    B.tt.xe.push(xe);
    return xe;
  };

  /** Ghi nhận lượt đỗ: thời điểm bắt đầu tính giờ = lúc ghi nhận (QĐ3). */
  B.ghiNhan = function (xe, nguon, luc, imLang) {
    if (xe.ghiNhan) return;
    xe.ghiNhan = true; xe.nguon = nguon; xe.gioVao = luc || B.tt.bayGio; B.tt.thongKe.luot++;
    var noi = xe.doanId ? 'đoạn ' + xe.doanId : 'NGOÀI VẠCH';
    var ai = nguon === 'CAMERA' ? 'Camera' : 'Nhân viên thu';
    B.ghiXe(xe, ai + ' ghi nhận xe vào (' + noi + ', mét ' + Math.round(xe.m) + ')');
    if (!imLang) B.ghi('xe-vao', ai + ' ghi nhận ' + xe.bienSo + ' vào ' + noi + '.');
  };

  /** Kiểm một thao tác thu theo chế độ vận hành ĐANG BẬT: được thu không, số mặc định, nhãn khoản thu.
   *  Đúng quy định: chỉ xe trong vạch, sau thời gian miễn phí, đúng số theo biểu giá.
   *  Theo thực tế bãi: thêm thu trước, thu xe ngoài vạch, sửa số (không vượt biểu giá); khoản gắn nhãn, bắt buộc lý do. */
  B.kiemTraThu = function (xe) {
    if (xe.gioRa) return { duoc: false, lyDoKhoa: 'Xe đã rời bãi.' };
    if (xe.choHuy) return { duoc: false, lyDoKhoa: 'Lượt đang chờ giám sát duyệt huỷ.' };
    var c = B.cauHinh, thucTe = B.thucTe(), ngoai = !xe.doanId;
    var pt = B.phaiThu(B.phutDo(xe, B.tt.bayGio)), cho = B.tienDangCho(xe), con = pt - xe.daThu - cho;
    if (cho > 0 && con <= 0) return { duoc: false, lyDoKhoa: 'Đang chờ ngân hàng báo khoản QR ' + B.tien(cho) + '. Không tạo khoản thu thứ hai.' };
    if (ngoai && !thucTe) return { duoc: false, lyDoKhoa: 'Xe đỗ ngoài vạch, không thuộc điểm đỗ. Chế độ đúng quy định: không thu, nhắc tài xế di chuyển vào vạch.' };
    // Trần: không thu quá biểu giá (giá dịch vụ do thành phố quy định)
    if (con > 0) return { duoc: true, macDinh: con, toiDa: con, loai: ngoai ? 'NGOAI_VACH' : null, suaSo: thucTe };
    if (pt === 0 && xe.daThu === 0 && cho === 0) {
      if (!thucTe) return { duoc: false, lyDoKhoa: 'Chưa hết ' + c.mienPhiPhut + ' phút miễn phí. Chế độ đúng quy định: không thu trước.' };
      return { duoc: true, macDinh: c.giaBlock, toiDa: c.giaBlock, loai: ngoai ? 'NGOAI_VACH' : 'THU_TRUOC', suaSo: true };
    }
    return { duoc: false, lyDoKhoa: 'Đã thu đủ tới thời điểm này.' };
  };

  /** Thu tiền. QR: tạo khoản chờ, ngân hàng xác nhận sau. Tiền mặt: xác nhận ngay. */
  B.thu = function (xe, soTien, hinhThuc, lyDo, nguoi) {
    var kt = B.kiemTraThu(xe);
    // Máy chủ tự kiểm, không tin giao diện: chế độ đúng quy định phải đúng số; không bao giờ vượt trần
    if (!kt.duoc || soTien <= 0 || soTien > kt.toiDa || (!kt.suaSo && soTien !== kt.macDinh)) return null;
    var loai = kt.loai || (soTien !== kt.macDinh ? 'KHAC_SO_TIEN' : null);
    var khoan = { id: 'k' + (++dem), xeId: xe.id, soTien: soTien, hinhThuc: hinhThuc, loai: loai, lyDo: lyDo || '', nguoi: nguoi, luc: B.tt.bayGio, trangThai: 'CHO' };
    xe.khoan.push(khoan);
    khoan.cheDo = B.cauHinh.cheDo; // lưu chế độ đang bật lúc thu
    if (loai) {
      xe.ngoaiLe = true; B.tt.thongKe.ngoaiLe++;
      B.ghi('ngoai-le', 'Thu theo thực tế ' + B.tenNgoaiLe[loai] + ' · ' + xe.bienSo + ' · ' + B.tien(soTien) + ' · lý do: ' + (lyDo || '—'), 1);
    }
    if (hinhThuc === 'QR') {
      B.tt.khoanCho[khoan.id] = khoan;
      B.ghiXe(xe, nguoi + ' tạo QR ' + B.tien(soTien) + ' (nội dung BDX ' + xe.ma + ')');
    } else B.xacNhanKhoan(khoan);
    return khoan;
  };
  B.tenNgoaiLe = { THU_TRUOC: '"thu trước miễn phí"', NGOAI_VACH: '"thu ngoài vạch"', KHAC_SO_TIEN: '"khác số tiền"' };

  B.xacNhanKhoan = function (khoan) {
    if (khoan.trangThai !== 'CHO') return;
    var xe = B.timXe(khoan.xeId);
    khoan.trangThai = 'DA_XAC_NHAN'; delete B.tt.khoanCho[khoan.id];
    if (!xe) return;
    xe.daThu += khoan.soTien;
    if (khoan.hinhThuc === 'QR') B.tt.thongKe.qr += khoan.soTien; else B.tt.thongKe.tienMat += khoan.soTien;
    if (khoan.loai) B.tt.thongKe.thuThucTe += khoan.soTien;
    var nguon = khoan.hinhThuc === 'QR' ? 'Ngân hàng báo: đã nhận ' : 'Thu tiền mặt ';
    B.ghiXe(xe, nguon + B.tien(khoan.soTien));
    B.ghi('thu', nguon + B.tien(khoan.soTien) + ' · ' + xe.bienSo + (khoan.hinhThuc === 'QR' ? ' (tự xác nhận)' : ' (' + khoan.nguoi + ')'));
  };

  /** Xác nhận xe ra; còn nợ ⇒ thất thu + cảnh báo. */
  B.xeRa = function (xe, ai) {
    if (xe.gioRa || xe.choHuy) return; // đang chờ duyệt huỷ: chưa đóng lượt
    var ptCuoi = B.khongThuDuoc(xe) ? 0 : B.phaiThu(B.phutDo(xe, B.tt.bayGio)), con = ptCuoi - xe.daThu;
    xe.gioRa = B.tt.bayGio;
    // Khoản QR còn chờ: huỷ. Tiền về sau khi đóng lượt ⇒ kế toán xử lý ở đối soát, không tự cộng.
    xe.khoan.forEach(function (k) { if (k.trangThai === 'CHO') { k.trangThai = 'HUY'; delete B.tt.khoanCho[k.id]; B.ghiXe(xe, 'Huỷ khoản QR ' + B.tien(k.soTien) + ' đang chờ (xe đã ra)'); } });
    if (xe.doanId && xe.daThu > ptCuoi) {
      B.tt.thongKe.canHoan += xe.daThu - ptCuoi;
      B.taoCanhBao(xe, 1, 'Thu vượt ' + B.tien(xe.daThu - ptCuoi) + ': ' + xe.bienSo + ' trả trước nhưng rời bãi trong thời gian miễn phí. Cần hoàn.');
    }
    if (con > 0 && !xe.doanId) { // ngoài vạch (chế độ thực tế): theo dõi riêng, không leo thang
      B.tt.thongKe.thatThuNgoai += con;
      B.ghiXe(xe, ai + ' xác nhận xe ra · ngoài vạch chưa thu ' + B.tien(con));
      B.ghi('xe-ra', xe.bienSo + ' (ngoài vạch) ra · chưa thu ' + B.tien(con));
    } else if (con > 0) {
      B.tt.thongKe.thatThu += con; B.tt.thongKe.luotThatThu++;
      B.ghiXe(xe, ai + ' xác nhận xe ra · CÒN THIẾU ' + B.tien(con));
      B.taoCanhBao(xe, 2, 'Thất thu ' + B.tien(con) + ': ' + xe.bienSo + ' đã rời bãi khi chưa thu đủ.');
    } else {
      B.ghiXe(xe, ai + ' xác nhận xe ra');
      B.ghi('xe-ra', xe.bienSo + ' ra · đỗ ' + B.thoiLuong(B.phutDo(xe, xe.gioRa)) + ' · đã thu ' + B.tien(xe.daThu));
    }
  };

  /** Cảnh báo "chờ thu" tự đóng khi xe đã thu hoặc đã ra; cảnh báo khác đóng khi điều hành đánh dấu đã xem. */
  B.canhBaoConMo = function (c) {
    if (c.daXem) return false;
    if (c.loai !== 'cho') return true;
    var xe = B.timXe(c.xeId);
    return !!xe && !xe.gioRa && B.mauXe(xe, B.tt.bayGio) === 'do';
  };

  // Nhật ký chỉ ghi thêm
  B.ghi = function (loai, noiDung, muc) {
    B.tt.nhatKy.unshift({ luc: B.tt.bayGio, loai: loai, noiDung: noiDung, muc: muc || 0 });
    if (B.tt.nhatKy.length > 300) B.tt.nhatKy.length = 300;
  };
  B.ghiXe = function (xe, noiDung) { xe.lichSu.push({ luc: B.tt.bayGio, noiDung: noiDung }); };

  B.taoCanhBao = function (xe, muc, noiDung, loai) {
    var cb = { id: 'c' + (++dem), luc: B.tt.bayGio, xeId: xe ? xe.id : null, muc: muc, noiDung: noiDung, loai: loai || 'khac', daXem: false };
    B.tt.canhBao.unshift(cb);
    B.ghi('canh-bao', (muc === 2 ? '[Leo thang] ' : '[Cảnh báo] ') + noiDung, muc);
    if (xe) B.ghiXe(xe, 'Cảnh báo: ' + noiDung);
    B.tt.thongBao = { noiDung: noiDung, muc: muc, xeId: xe ? xe.id : null, het: Date.now() + 5000 };
  };
})(window.BDX);
