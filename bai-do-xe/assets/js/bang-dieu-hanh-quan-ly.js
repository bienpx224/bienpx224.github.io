/* Bảng điều hành cho quản lý: chỉ số ca, cảnh báo cần xử lý, đối soát nhanh, nhật ký chỉ ghi thêm. */
(function (B) {
  function o(so, ten, mau) { return '<div class="o"><div class="so"' + (mau ? ' style="color:' + mau + '"' : '') + '>' + so + '</div><div class="ten">' + ten + '</div></div>'; }

  B.veBangDieuHanh = function () {
    var tt = B.tt, tk = tt.thongKe, now = tt.bayGio, dem = { do: 0, xanh: 0, vang: 0, ngoai: 0, chua: 0 };
    tt.xe.forEach(function (x) { if (!x.gioRa) dem[B.mauXe(x, now)]++; });
    var dangDo = dem.do + dem.xanh + dem.vang + dem.ngoai;
    var cho = Object.keys(tt.khoanCho).map(function (k) { return tt.khoanCho[k]; });
    var moCb = {}; tt.canhBao.filter(B.canhBaoConMo).forEach(function (c) { moCb[c.xeId || c.id] = 1; }); moCb = Object.keys(moCb).length;
    var daHuy = tt.daHuy || 0;
    var s = o(dangDo + ' / ' + B.sucChua(), 'Xe đang đỗ (đã ghi nhận) / chỗ ước tính') +
      o(B.tien(tk.qr + tk.tienMat), 'Doanh thu ca · QR ' + B.tien(tk.qr) + ' · TM ' + B.tien(tk.tienMat)) +
      o(dem.do, 'Xe đang chờ thu (đỏ)', dem.do ? '#dc2626' : '') +
      o(B.tien(tk.thatThu), 'Thất thu: ' + tk.luotThatThu + ' xe ra khi chưa thu đủ', tk.thatThu ? '#dc2626' : '') +
      o(B.tien(tk.thuThucTe), 'Thu theo thực tế: ' + tk.ngoaiLe + ' khoản (thu trước, ngoài vạch, khác số tiền)', tk.ngoaiLe ? '#7c3aed' : '') +
      (tk.thatThuNgoai ? o(B.tien(tk.thatThuNgoai), 'Xe ngoài vạch ra khi chưa thu (theo dõi riêng)', '#7c3aed') : '') +
      o(B.tien(tk.canHoan), 'Thu vượt cần hoàn (tạm thu, xe đi trong miễn phí)', tk.canHoan ? '#b45309' : '') +
      o(moCb, 'Xe có cảnh báo đang mở', moCb ? '#dc2626' : '');
    if (daHuy) s += o(daHuy, 'Lượt ghi nhầm đã huỷ (giám sát duyệt, vẫn lưu vết)');
    document.getElementById('bdh-kpi').innerHTML = s;

    var choDuyet = B.veChoDuyetHuy();
    document.getElementById('bdh-canh-bao').innerHTML = choDuyet + (tt.canhBao.length ? tt.canhBao.slice(0, 30).map(function (c) {
      var xe = c.xeId ? B.timXe(c.xeId) : null, mo = B.canhBaoConMo(c);
      return '<div class="canh-bao' + (c.muc === 2 ? ' muc2' : '') + (mo ? '' : ' da-xem') + '"><b>' + B.gio(c.luc) + '</b> ' + c.noiDung +
        '<div style="margin-top:4px;display:flex;gap:6px">' + (xe ? '<button class="nut nho" data-bdh="xem-xe" data-id="' + xe.id + '">Xem bằng chứng</button>' : '') +
        (!mo ? '<span class="phu nho">' + (c.daXem ? 'Đã xem' : 'Đã đóng (đã thu hoặc xe đã ra)') + '</span>' : '<button class="nut nho" data-bdh="da-xem" data-id="' + c.id + '">Đánh dấu đã xem</button>') + '</div></div>';
    }).join('') : (choDuyet ? '' : '<p class="phu nho">Chưa có cảnh báo. Thử tình huống "Nhân viên không ra thu".</p>'));

    document.getElementById('bdh-doi-soat').innerHTML =
      '<table class="bang"><tr><th>Hình thức</th><th>Đã xác nhận</th><th>Đang chờ</th></tr>' +
      '<tr><td>QR chuyển khoản</td><td>' + B.tien(tk.qr) + '<br><span class="phu nho">tự khớp với báo có ngân hàng</span></td><td>' + cho.length + ' khoản · ' + B.tien(cho.reduce(function (a, k) { return a + k.soTien; }, 0)) + '</td></tr>' +
      '<tr><td>Tiền mặt</td><td>' + B.tien(tk.tienMat) + '<br><span class="phu nho">nhân viên nộp cuối ca</span></td><td>—</td></tr></table>';

    document.getElementById('bdh-nhat-ky').innerHTML = tt.nhatKy.slice(0, 60).map(function (n) {
      var mau = n.muc === 2 ? '#7f1d1d' : (n.muc === 1 ? '#b45309' : 'inherit');
      return '<div class="dong"><span class="gio">' + B.gio(n.luc) + '</span><span style="color:' + mau + '">' + n.noiDung + '</span></div>';
    }).join('');
  };

  function xuLy(e) {
    if (e.type === 'click' && e.detail !== 0) return;
    var nut = e.target.closest('[data-bdh]'); if (!nut) return;
    var id = nut.getAttribute('data-id');
    if (nut.getAttribute('data-bdh') === 'da-xem') {
      var cb = B.tt.canhBao.find(function (c) { return c.id === id; });
      if (cb) { cb.daXem = true; B.ghi('xu-ly', 'Điều hành đã xem cảnh báo: ' + cb.noiDung); }
    } else if (nut.getAttribute('data-bdh') === 'xem-xe') B.chonXe(id);
    else B.duyetHuy(id, nut.getAttribute('data-bdh') === 'duyet-huy');
    e.preventDefault(); B.veNgay();
  }
  B.ganSuKienBangDieuHanh = function () {
    var el = document.getElementById('bdh');
    el.addEventListener('pointerdown', xuLy); el.addEventListener('click', xuLy);
  };
})(window.BDX);
