/* 5 tình huống dùng thử và chế độ tự chạy. Thao tác trên điện thoại bằng chính các nút của app (như người dùng bấm). */
(function (B) {
  var luot = 0, xeKb = null; // luot: mã lượt chạy, đổi là huỷ các bước đang hẹn giờ

  function $(id) { return document.getElementById(id); }
  function phuDe(t) { $('phu-de').textContent = t; }
  function sau(ms, ma, fn) { setTimeout(function () { if (ma === luot) fn(); }, ms); }
  function chonGiaTri(id, v) { var el = $(id); if (el.value !== v) { el.value = v; el.dispatchEvent(new Event('change')); } }
  // Chỉ bấm khi điện thoại vẫn đang mở đúng xe của tình huống
  function bam(sel) { var n = document.querySelector('#dt-man ' + sel); if (n && !n.disabled && B.tt.chonXeId === xeKb) n.click(); }
  function dongPhu() { var n = document.querySelector('#dt-lop-phu [data-hd="dong"]'); if (n) n.click(); }
  function chayTiep() { if (!B.tt.chay) $('dk-chay').click(); }
  function chay(phut) { for (var i = 0; i < phut * 6; i++) B.buoc(10 / B.tt.tocDo); B.veNgay(); }
  function xeCon() { var x = xeKb && B.timXe(xeKb); return x && !x.gioRa ? x : null; }

  /** Đặt lại bãi mẫu rồi cho một xe vào đoạn chỉ định. */
  function xeMoi(m, cheDoNv) {
    B.datLai();
    $('dk-chay').textContent = '⏸ Tạm dừng';
    chonGiaTri('dk-che-do', 'QUY_DINH'); chonGiaTri('dk-nguon', 'BAO_VE'); chonGiaTri('dk-bao-ve', cheDoNv);
    B.tt.tocDo = 10; $('dk-toc-do').value = '10';
    B.tt.baoVe.cheDo = cheDoNv;
    B.tt.xe = B.tt.xe.filter(function (x) { return Math.abs(x.m - m) > 6; });
    var x = B.taoXe(m, B.tt.bayGio);
    x.roiLuc = B.tt.bayGio + 3 * 3600000; x.moi = Date.now(); xeKb = x.id;
    B.ghiNhan(x, 'BAO_VE');
    return x;
  }

  var BUOC = {
    1: function () {
      var x = xeMoi(24, 'TAY');
      B.tt.baoVe.m = B.tt.baoVe.mHienThi = 30;
      B.chonXe(x.id);
      phuDe('Bước 1. Xe đỗ vào vạch, nhân viên chụp ảnh. Hệ thống bắt đầu tính giờ: xe màu xanh, còn 15 phút miễn phí.');
      return 7000;
    },
    2: function (ma) {
      var x = xeCon();
      if (!x || x.daThu > 0 || x.choHuy) BUOC[1](ma);
      chay(Math.max(0, 16 - B.phutDo(xeCon(), B.tt.bayGio)));
      B.chonXe(xeKb);
      phuDe('Bước 2. Quá 15 phút miễn phí: xe chuyển đỏ, điện thoại hiện đúng số tiền phải thu 50.000 đ.');
      return 7000;
    },
    3: function (ma) {
      var x = xeCon();
      if (!x || x.choHuy || x.daThu > 0 || B.mauXe(x, B.tt.bayGio) !== 'do') BUOC[2](ma);
      dongPhu();
      B.chonXe(xeKb);
      phuDe('Bước 3. Nhân viên bấm "Thu bằng QR", đưa mã cho tài xế quét bằng ứng dụng ngân hàng.');
      sau(900, ma, function () { bam('[data-hd="mo-thu"][data-ht="QR"]'); });
      sau(4500, ma, function () { bam('[data-hd="gia-lap-ck"]'); });
      sau(6600, ma, function () {
        var c = xeCon();
        if (c && c.daThu > 0) phuDe('Bước 3. Ngân hàng báo tiền đã về tài khoản công ty: xe tự chuyển vàng, nhân viên không phải xác nhận tay.');
      });
      sau(9000, ma, dongPhu);
      return 9500;
    },
    4: function (ma) {
      var x = xeMoi(200, 'LO_LA');
      B.tt.chonXeId = null; B.veNgay();
      phuDe('Bước 4. Một xe đỗ xa bốt, nhân viên ngồi trong bốt không ra. Thời gian được tua nhanh.');
      var dem = 0;
      (function tiep() {
        sau(350, ma, function () {
          if (!B.tt.chay) { tiep(); return; } // đang tạm dừng thì chờ
          chay(1); dem++;
          if (x.cb2) { phuDe('Bước 4. Xe đỏ quá 5 phút: nhắc nhân viên. Thêm 3 phút vẫn chưa tới: báo giám sát, kèm vị trí và dòng thời gian.'); B.veNgay(); return; }
          if (dem < 40) tiep();
        });
      })();
      return 16000;
    },
    5: function () {
      dongPhu();
      // Bảo đảm ca có đủ ba loại để đối soát: một khoản QR, một khoản tiền mặt, một xe đi chưa trả
      if (!B.tt.thongKe.qr) thuMau('QR');
      if (!B.tt.thongKe.tienMat) thuMau('TIEN_MAT');
      if (!B.tt.thongKe.luotThatThu) { var x = xeDaDo(); if (x) B.xeRa(x, 'Nhân viên thu'); }
      B.veNgay();
      phuDe('Bước 5. Đối soát ca: tiền QR khớp với ngân hàng, tiền mặt khớp với số phải nộp, xe đi chưa trả nằm trong mục thất thu.');
      $('o-doi-soat').scrollIntoView({ block: 'center', behavior: 'smooth' });
      return 6000;
    }
  };

  /** Một xe đã đỗ 30 phút, chưa thu (dùng tạo số liệu đối soát). */
  function xeDaDo() {
    var m = B.timCho(false);
    if (m === null) return null;
    var x = B.taoXe(m, B.tt.bayGio - 30 * 60000);
    x.roiLuc = B.tt.bayGio + 3600000;
    B.ghiNhan(x, 'BAO_VE', B.tt.bayGio - 30 * 60000, true);
    return x;
  }
  function thuMau(hinhThuc) {
    var x = xeDaDo(), kt = x && B.kiemTraThu(x);
    if (!kt || !kt.duoc) return;
    var k = B.thu(x, kt.macDinh, hinhThuc, '', B.tt.baoVe.ten);
    if (k && hinhThuc === 'QR') B.xacNhanKhoan(k);
  }

  function dung() { luot++; $('kb-tu-chay').textContent = '▶ Tự chạy cả 5 bước'; $('kb-tu-chay').dataset.dang = ''; }
  function danhDau(n) { document.querySelectorAll('[data-kb]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kb === String(n)); }); }

  function tuChay() {
    if ($('kb-tu-chay').dataset.dang) { dung(); phuDe('Đã dừng. Có thể tự bấm trên điện thoại hoặc chọn một bước.'); return; }
    dung();
    chayTiep();
    var ma = luot, nut = $('kb-tu-chay');
    nut.textContent = '■ Dừng'; nut.dataset.dang = '1';
    (function buoc(n) {
      if (n > 5) { dung(); return; }
      danhDau(n);
      var cho = BUOC[n](ma);
      if (n < 5) $('so-do').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      sau(cho, ma, function () { buoc(n + 1); });
    })(1);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('kb-tu-chay')) return;
    $('kb-tu-chay').addEventListener('click', tuChay);
    document.querySelectorAll('[data-kb]').forEach(function (b) {
      b.addEventListener('click', function () {
        dung(); danhDau(b.dataset.kb);
        chayTiep();
        BUOC[b.dataset.kb](luot);
      });
    });
  });
})(window.BDX);
