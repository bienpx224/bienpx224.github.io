/* App nhân viên trên điện thoại: danh sách xe theo mức ưu tiên, chi tiết lượt đỗ, thông báo đẩy.
 * Nội dung vẽ lại mỗi giây; nút dùng thuộc tính data-hd, xử lý ở app-bao-ve-thu-tien-qr.js. */
(function (B) {
  B.ui = B.ui || { lopPhu: null };

  function dongXe(x) {
    var mau = B.mauXe(x, B.tt.bayGio), phut = B.phutDo(x, B.tt.bayGio), c = B.cauHinh, phai;
    if (mau === 'xanh') {
      var con = Math.max(0, c.mienPhiPhut * 60 - phut * 60);
      phai = '<span class="phu">miễn phí còn</span><br><b>' + Math.floor(con / 60) + ':' + ('0' + Math.floor(con % 60)).slice(-2) + '</b>';
    } else if (mau === 'do') phai = '<span class="phu">cần thu</span><br><b style="color:#dc2626">' + B.tien(B.phaiThu(phut) - x.daThu) + '</b>';
    else if (mau === 'vang') phai = '<span class="phu">đã thu</span><br><b>' + B.tien(x.daThu) + '</b>';
    else phai = '<span class="phu">ngoài vạch</span>';
    return '<button class="xe-dong" data-hd="chon" data-id="' + x.id + '"><span class="mau" style="background:' + B.maMau[mau] + '"></span>' +
      '<span><span class="bs">' + x.bienSo + '</span><br><span class="phu nho">' + (x.doanId ? 'Đoạn ' + x.doanId : 'Ngoài vạch') + ' · ' + B.thoiLuong(phut) + '</span></span>' +
      '<span class="phai">' + phai + '</span></button>';
  }

  function danhSach() {
    var now = B.tt.bayGio, nhom = { do: [], xanh: [], vang: [], ngoai: [] };
    B.tt.xe.forEach(function (x) { if (!x.gioRa && x.ghiNhan) { var m = B.mauXe(x, now); if (nhom[m]) nhom[m].push(x); } });
    nhom.do.sort(function (a, b) { return (a.doTu || 0) - (b.doTu || 0); });
    nhom.xanh.sort(function (a, b) { return a.gioVao - b.gioVao; });
    var s = '';
    if (B.cauHinh.nguon === 'BAO_VE') s += '<button class="nut-lon qr" data-hd="ghi-nhan-gan">📷 Ghi nhận xe vào (xe gần tôi)</button>';
    else s += '<div class="ly-do-khoa" style="background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a">Giai đoạn camera: camera tự ghi nhận xe đứng yên trong vạch; nhân viên chỉ thu tiền.</div>';
    [['do', 'Cần thu ngay'], ['xanh', 'Đang miễn phí'], ['vang', 'Đã thu'], ['ngoai', 'Ngoài vạch (nhắc di chuyển, không thu)']].forEach(function (n) {
      if (!nhom[n[0]].length) return;
      s += '<div class="nhom">' + n[1] + ' (' + nhom[n[0]].length + ')</div>' + nhom[n[0]].map(dongXe).join('');
    });
    return s;
  }

  function chiTiet(x) {
    var now = B.tt.bayGio, mau = B.mauXe(x, now), c = B.cauHinh, s = '';
    s += '<button class="nut" data-hd="ve">← Danh sách</button><div class="chi-tiet" style="margin-top:10px">';
    s += '<div class="bs-lon">' + x.bienSo + '</div><span class="trang-thai" style="background:' + B.maMau[mau] + '">' + B.tenMau[mau] + '</span>';
    if (!x.doanId && mau !== 'ngoai') s += ' <span class="trang-thai" style="background:#7c3aed">Ngoài vạch</span>';
    if (!x.ghiNhan) {
      s += '<p class="nho" style="margin-top:10px">Xe đã đỗ nhưng hệ thống chưa biết. ' + (c.nguon === 'CAMERA' ? 'Camera sẽ tự ghi nhận khi xe đứng yên 60 giây.' : 'Nhân viên thu chụp ảnh để bắt đầu tính giờ.') + '</p>';
      if (c.nguon === 'BAO_VE') s += '<button class="nut-lon qr" data-hd="ghi-nhan" data-id="' + x.id + '">📷 Chụp ảnh và ghi nhận xe vào</button>';
      return s + '<button class="nut-lon phu2" data-hd="di-toi" data-id="' + x.id + '">🚶 Đi tới xe</button></div>';
    }
    var phut = B.phutDo(x, now), pt = B.khongThuDuoc(x) ? 0 : B.phaiThu(phut), con = Math.max(0, pt - x.daThu);
    var moc = phut <= c.mienPhiPhut ? c.mienPhiPhut : Math.ceil(phut / c.blockPhut) * c.blockPhut;
    s += '<dl><dt>Vị trí</dt><dd>' + (x.doanId ? 'Đoạn ' + x.doanId : 'Ngoài vạch') + ', mét ' + Math.round(x.m) + '</dd>' +
      '<dt>Ghi nhận bởi</dt><dd>' + (x.nguon === 'CAMERA' ? 'Camera' : 'Nhân viên thu') + ' lúc ' + B.gio(x.gioVao) + '</dd>' +
      '<dt>Đã đỗ</dt><dd>' + B.thoiLuong(phut) + '</dd><dt>Phải thu</dt><dd>' + B.tien(pt) + '</dd>' +
      '<dt>Đã thu</dt><dd>' + B.tien(x.daThu) + '</dd><dt>Còn thiếu</dt><dd style="color:' + (con ? '#dc2626' : 'inherit') + '">' + B.tien(con) + '</dd>' +
      '<dt>Mốc tăng tiếp</dt><dd>' + B.gio(x.gioVao + moc * 60000) + ' → ' + B.tien(B.phaiThu(moc + 0.01)) + '</dd>' +
      '<dt>Bạn cách xe</dt><dd>~' + Math.round(B.khoangCach(x)) + ' m <span class="phu nho">(GPS ±15 m)</span></dd></dl>';
    var kt = B.kiemTraThu(x);
    s += '<button class="nut-lon phu2" data-hd="di-toi" data-id="' + x.id + '">🚶 Đi tới xe</button>';
    s += '<button class="nut-lon qr" data-hd="mo-thu" data-ht="QR" data-id="' + x.id + '"' + (kt.duoc ? '' : ' disabled') + '>▦ Thu bằng QR chuyển khoản</button>';
    s += '<button class="nut-lon tm" data-hd="mo-thu" data-ht="TIEN_MAT" data-id="' + x.id + '"' + (kt.duoc ? '' : ' disabled') + '>💵 Thu tiền mặt</button>';
    if (!kt.duoc) s += '<div class="ly-do-khoa">' + kt.lyDoKhoa + '</div>';
    else if (kt.loai === 'THU_TRUOC') s += '<div class="ly-do-khoa che-do-tt">Chế độ theo thực tế bãi: được thu trước khi hết miễn phí. Chọn lý do; khoản gắn nhãn "thu trước". Xe rời bãi trong thời gian miễn phí ⇒ báo cần hoàn.</div>';
    else if (kt.loai === 'NGOAI_VACH') s += '<div class="ly-do-khoa che-do-tt">Chế độ theo thực tế bãi: xe ngoài vạch tính tiền như trong vạch. Chọn lý do; khoản gắn nhãn "ngoài vạch".</div>';
    s += B.nutSuaHuy(x);
    s += '<button class="nut-lon phu2" data-hd="xe-ra" data-id="' + x.id + '"' + (x.choHuy ? ' disabled' : '') + '>🚗 Xác nhận xe ra</button>';
    s += '<div class="nhom">Dòng thời gian lượt đỗ</div><div class="danh-sach" style="max-height:none">' +
      x.lichSu.slice().reverse().map(function (l) { return '<div class="dong"><span class="gio">' + B.gio(l.luc) + '</span><span>' + l.noiDung + '</span></div>'; }).join('') + '</div>';
    return s + '</div>';
  }

  B.veDienThoai = function () {
    var tt = B.tt, bv = tt.baoVe, x = tt.chonXeId ? B.timXe(tt.chonXeId) : null;
    if (tt.chonXeId && !x) tt.chonXeId = null;
    document.getElementById('dt-tren').innerHTML = '<div style="display:flex;justify-content:space-between"><b>' + bv.ten + '</b><b>' + B.gio(tt.bayGio) + '</b></div>' +
      '<div>Bãi mẫu · ca sáng · 📍 định vị bật · <span class="the-che-do' + (B.thucTe() ? ' tt' : '') + '">' + (B.thucTe() ? 'theo thực tế bãi' : 'đúng quy định') + '</span></div>';
    document.getElementById('dt-noi-dung').innerHTML = x ? chiTiet(x) : danhSach();
    var tb = tt.thongBao, el = document.getElementById('dt-thong-bao');
    if (tb && Date.now() < tb.het) {
      el.hidden = false; el.style.borderLeftColor = tb.muc === 2 ? '#7f1d1d' : '#dc2626';
      el.innerHTML = '<b>🔔 Thông báo đẩy' + (tb.muc === 2 ? ' · đã báo điều hành' : '') + '</b><br>' + tb.noiDung;
      el.setAttribute('data-id', tb.xeId || '');
    } else el.hidden = true;
  };
})(window.BDX);
