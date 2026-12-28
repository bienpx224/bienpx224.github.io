/* Vòng lặp mô phỏng: xe đến/đi, camera phát hiện (giai đoạn camera), nhân viên ảo, định vị có sai số, cảnh báo.
 * Cảnh báo tương ứng job kiểm tra 30 giây của parking-service (luồng L5). */
(function (B) {
  var TOC_DO_DI = 1.4; // m/giây khi nhân viên đi bộ

  /** Tìm chỗ trống ≥ 5 m quanh vị trí ngẫu nhiên; ngoaiVach = đỗ ở khoảng giữa các đoạn vạch. */
  B.timCho = function (ngoaiVach) {
    for (var thu = 0; thu < 40; thu++) {
      var m;
      if (ngoaiVach) { m = [B.ngauNhien(42, 50), B.ngauNhien(99, 108), B.ngauNhien(162, 170)][Math.floor(Math.random() * 3)]; }
      else { var d = B.doanVach[Math.floor(Math.random() * B.doanVach.length)]; m = B.ngauNhien(d.tu + 2.5, d.den - 2.5); }
      var vuong = B.tt.xe.some(function (x) { return !x.gioRa && Math.abs(x.m - m) < 5; });
      if (!vuong) return m;
    }
    return null;
  };
  B.themXe = function (ngoaiVach) {
    var m = B.timCho(ngoaiVach);
    if (m === null) return null;
    var xe = B.taoXe(m, B.tt.bayGio);
    xe.moi = Date.now();
    return xe;
  };

  B.buoc = function (giayThuc) {
    var tt = B.tt, c = B.cauHinh, dt = giayThuc * tt.tocDo, now;
    tt.bayGio += dt * 1000; now = tt.bayGio;

    // Xe mới đến: trung bình 1 xe / 3 phút
    if (Math.random() < dt / 180 && tt.xe.filter(function (x) { return !x.gioRa; }).length < 30) B.themXe(Math.random() < 0.15);

    tt.xe.forEach(function (xe) {
      if (xe.gioRa) return;
      // giai đoạn camera: thấy xe đứng yên 60 giây ⇒ tự tạo lượt
      if (c.nguon === 'CAMERA' && !xe.ghiNhan && now >= xe.camThayLuc) B.ghiNhan(xe, 'CAMERA', xe.camThayLuc);
      // Xe rời đi theo dự kiến
      if (now >= xe.roiLuc && !xe.choHuy) {
        if (!xe.ghiNhan) {
          xe.gioRa = now; tt.thongKe.lot++;
        } else B.xeRa(xe, c.nguon === 'CAMERA' ? 'Camera' : 'Nhân viên thu');
      }
    });
    // Xe đã ra lâu hơn 2 phút thì gỡ khỏi sơ đồ
    tt.xe = tt.xe.filter(function (x) { return !x.gioRa || now - x.gioRa < 120000; });

    baoVeAo(dt, now);
    diChuyen(dt);
    kiemCanhBao(now);
  };

  /** Khoảng cách theo tuyến giữa vị trí định vị (có sai số) của nhân viên và xe. */
  B.khoangCach = function (xe) { return Math.abs(B.tt.baoVe.mHienThi - xe.m); };

  // Người xem đang giữ xe (hộp thoại thu đang mở, hoặc vừa chạm vào xe đang chọn trong 30 giây):
  // nhân viên ảo không giành, để họ tự thao tác. Để yên quá lâu thì nhân viên ảo làm tiếp.
  function nguoiXemGiu(xe) {
    var lp = B.ui && B.ui.lopPhu;
    if (lp && lp.xeId === xe.id) return true;
    return xe.id === B.tt.chonXeId && Date.now() - (B.tt.lucCham || 0) < 30000;
  }

  function diChuyen(dt) {
    var bv = B.tt.baoVe;
    if (bv.dich !== null && bv.banDen <= 0) {
      var kc = bv.dich - bv.m, b = TOC_DO_DI * dt;
      bv.m = Math.abs(kc) <= b ? bv.dich : bv.m + Math.sign(kc) * b;
    }
    // GPS điện thoại: sai số đi bộ ngẫu nhiên trong ±8 m
    bv.nhieu = Math.max(-8, Math.min(8, bv.nhieu + B.ngauNhien(-1.5, 1.5)));
    bv.mHienThi = Math.max(0, Math.min(B.tuyen.dai, bv.m + bv.nhieu));
  }

  function baoVeAo(dt, now) {
    var bv = B.tt.baoVe, c = B.cauHinh;
    if (bv.cheDo === 'TAY' && !bv.viec) return;
    // nhân viên tự ghi nhận xe trong tầm nhìn (sau ~20 giây phản ứng)
    if (c.nguon === 'BAO_VE' && bv.cheDo !== 'TAY') {
      B.tt.xe.forEach(function (xe) {
        if (!nguoiXemGiu(xe) && !xe.ghiNhan && !xe.gioRa && Math.abs(bv.m - xe.m) <= c.tamNhinM && now - xe.gioThucVao > 20000) B.ghiNhan(xe, 'BAO_VE');
      });
    }
    if (bv.banDen > 0) { bv.banDen -= dt; if (bv.banDen <= 0) hoanTatViec(); return; }
    if (bv.mucTieuTay) { // người xem bấm "Đi tới xe": đi tới rồi dừng, không tự thu
      if (Math.abs(bv.m - bv.dich) < 1) { bv.mucTieuTay = null; bv.dich = null; }
      return;
    }
    var muc = chonViec(now);
    if (!muc) {
      if (bv.cheDo === 'LO_LA') { bv.dich = B.viTriBot; return; }
      // Chăm chỉ: không có việc thì tuần tra hai đầu bãi
      if (bv.dich === null || Math.abs(bv.m - bv.dich) < 1) { bv.tuanTraVe = bv.tuanTraVe > 110 ? 10 : 210; bv.dich = bv.tuanTraVe; }
      return;
    }
    bv.dich = muc.m;
    if (Math.abs(bv.m - muc.m) < 3) { bv.viec = muc.id; bv.banDen = 30; } // 30 giây nói chuyện, lấy tiền
  }

  function chonViec(now) {
    var bv = B.tt.baoVe, c = B.cauHinh;
    var ung = B.tt.xe.filter(function (xe) {
      if (nguoiXemGiu(xe)) return false;
      if (xe.gioRa || !xe.ghiNhan || !B.kiemTraThu(xe).duoc) return false;
      if (bv.viec === xe.id) return true;
      var mau = B.mauXe(xe, now);
      if (bv.cheDo === 'LO_LA') return xe.cb2; // lơ là: chỉ đi khi bị leo thang
      if (mau === 'do') return true;
      return mau === 'xanh' && B.thucTe() && xe.seTraTruoc && B.phutDo(xe, now) > 2;
    });
    ung.sort(function (a, b) { return Math.abs(a.m - bv.m) - Math.abs(b.m - bv.m); });
    return ung[0] || null;
  }

  function hoanTatViec() {
    var bv = B.tt.baoVe, xe = B.timXe(bv.viec);
    bv.viec = null;
    if (!xe || xe.gioRa || nguoiXemGiu(xe)) return;
    var kt = B.kiemTraThu(xe);
    if (!kt.duoc) return;
    var lyDo = kt.loai === 'THU_TRUOC' ? 'Tài xế đồng ý trả trước' : (kt.loai === 'NGOAI_VACH' ? 'Tài xế đồng ý trả' : '');
    var qr = Math.random() < 0.7;
    var k = B.thu(xe, kt.macDinh, qr ? 'QR' : 'TIEN_MAT', lyDo, bv.ten);
    if (k && qr) setTimeout(function () { B.xacNhanKhoan(k); }, 1500); // tài xế quét, ngân hàng báo
  }

  function kiemCanhBao(now) {
    var c = B.cauHinh;
    B.tt.xe.forEach(function (xe) {
      if (xe.gioRa || !xe.ghiNhan || xe.choHuy) return;
      if (B.mauXe(xe, now) !== 'do') { xe.doTu = null; xe.cb1 = xe.cb2 = xe.daToi = false; return; }
      if (!xe.doTu) xe.doTu = now;
      var phutDo = (now - xe.doTu) / 60000, kc = B.khoangCach(xe);
      if (kc <= c.banKinhM) {
        if (!xe.daToi) { xe.daToi = true; B.ghiXe(xe, 'Định vị: nhân viên đã tới gần xe (cách ~' + Math.round(kc) + ' m, sai số ±15 m)'); }
        return;
      }
      if (phutDo >= c.nguongDoPhut && !xe.cb1) {
        xe.cb1 = true;
        B.taoCanhBao(xe, 1, xe.bienSo + ' chờ thu ' + c.nguongDoPhut + ' phút; nhân viên đang cách ~' + Math.round(kc) + ' m.', 'cho');
      }
      if (phutDo >= c.nguongDoPhut + c.leoThangPhut && !xe.cb2) {
        xe.cb2 = true;
        B.taoCanhBao(xe, 2, xe.bienSo + ' chờ thu ' + Math.round(phutDo) + ' phút, nhân viên chưa tới. Đã báo điều hành.', 'cho');
      }
    });
  }
})(window.BDX);
