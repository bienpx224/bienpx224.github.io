/* App nhân viên: hộp thu tiền (số tiền, lý do ngoại lệ, cảnh báo khoảng cách), mã VietQR minh hoạ, xử lý mọi nút. */
(function (B) {
  var LY_DO = ['Tài xế đồng ý trả trước (tạm thu)', 'Tài xế báo sẽ đỗ lâu (tạm thu)', 'Tài xế đồng ý trả (đỗ ngoài vạch)', 'Thu thiếu theo thoả thuận', 'Khác (ghi chú khi đối soát)'];

  /** Ô vuông giả mã QR, sinh từ chuỗi nội dung (chỉ để minh hoạ, không quét được). */
  function qrGia(chuoi) {
    var n = 25, o = 6, s = '', h = 0, i;
    for (i = 0; i < chuoi.length; i++) h = (h * 31 + chuoi.charCodeAt(i)) >>> 0;
    function ngauNhien() { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }
    function dinh(x, y) { s += '<rect x="' + x * o + '" y="' + y * o + '" width="' + 7 * o + '" height="' + 7 * o + '" fill="#000"/><rect x="' + (x + 1) * o + '" y="' + (y + 1) * o + '" width="' + 5 * o + '" height="' + 5 * o + '" fill="#fff"/><rect x="' + (x + 2) * o + '" y="' + (y + 2) * o + '" width="' + 3 * o + '" height="' + 3 * o + '" fill="#000"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var goc = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!goc && ngauNhien() < 0.48) s += '<rect x="' + x * o + '" y="' + y * o + '" width="' + o + '" height="' + o + '"/>';
    }
    dinh(0, 0); dinh(n - 7, 0); dinh(0, n - 7);
    return '<svg class="qr-anh" width="170" height="170" viewBox="0 0 ' + n * o + ' ' + n * o + '">' + s + '</svg>';
  }

  function moLopPhu(html) { var el = document.getElementById('dt-lop-phu'); el.innerHTML = '<div class="hop">' + html + '</div>'; el.hidden = false; }
  function dongLopPhu() { var el = document.getElementById('dt-lop-phu'); el.hidden = true; el.innerHTML = ''; B.ui.lopPhu = null; }

  function hopThu(xe, hinhThuc) {
    var kt = B.kiemTraThu(xe); if (!kt.duoc) return;
    // Đúng quy định, số tiền đúng biểu giá: hiện mã QR ngay, không hỏi thêm
    if (hinhThuc === 'QR' && !kt.suaSo && !kt.loai) { var k = B.thu(xe, kt.macDinh, 'QR', '', B.tt.baoVe.ten); if (k) hopQR(xe, k); return; }
    var kc = Math.round(B.khoangCach(xe));
    B.ui.lopPhu = { loai: 'thu', xeId: xe.id, hinhThuc: hinhThuc, macDinh: kt.macDinh, loaiNgoaiLe: kt.loai };
    moLopPhu('<h3>' + (hinhThuc === 'QR' ? 'Thu bằng QR' : 'Thu tiền mặt') + ' · ' + xe.bienSo + '</h3>' +
      '<label class="nho">Số tiền (đ) · tối đa ' + B.tien(kt.toiDa) + ' theo biểu giá</label><input id="thu-so" type="number" step="1000" min="0" max="' + kt.toiDa + '" value="' + kt.macDinh + '"' + (kt.suaSo ? '' : ' readonly') + '>' +
      (kt.suaSo ? '' : '<div class="ly-do-khoa">Chế độ đúng quy định: số tiền khoá theo biểu giá.</div>') +
      '<div' + (kt.suaSo ? '' : ' style="display:none"') + '><label class="nho">Lý do ' + (kt.loai ? '<b style="color:#dc2626">(bắt buộc: ' + B.tenNgoaiLe[kt.loai] + ')</b>' : '(bắt buộc nếu đổi số tiền)') + '</label>' +
      '<select id="thu-ly-do"><option value="">— chọn lý do —</option>' + LY_DO.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
      (kc > 30 ? '<div class="ly-do-khoa">Định vị cho thấy bạn đang cách xe ~' + kc + ' m. Khoản thu vẫn được lưu, kèm khoảng cách này.</div>' : '') +
      '<div id="thu-loi" class="ly-do-khoa" hidden></div>' +
      '<button class="nut-lon ' + (hinhThuc === 'QR' ? 'qr' : 'tm') + '" data-hd="xac-nhan-thu">Xác nhận</button><button class="nut-lon phu2" data-hd="dong">Huỷ</button>');
  }

  function xacNhanThu() {
    var lp = B.ui.lopPhu, xe = B.timXe(lp.xeId);
    var so = Math.round(Number(document.getElementById('thu-so').value) || 0), lyDo = document.getElementById('thu-ly-do').value;
    var loi = document.getElementById('thu-loi');
    var kt = xe && B.kiemTraThu(xe);
    if (!xe || so <= 0) { loi.hidden = false; loi.textContent = 'Số tiền phải lớn hơn 0.'; return; }
    if (kt && so > kt.toiDa) { loi.hidden = false; loi.textContent = 'Không thu quá biểu giá: tối đa ' + B.tien(kt.toiDa) + '.'; return; }
    if ((lp.loaiNgoaiLe || so !== lp.macDinh) && !lyDo) { loi.hidden = false; loi.textContent = 'Khoản thu theo thực tế (thu trước, ngoài vạch hoặc khác số tiền): hãy chọn lý do.'; return; }
    var kc = Math.round(B.khoangCach(xe));
    var k = B.thu(xe, so, lp.hinhThuc, lyDo, B.tt.baoVe.ten);
    if (!k) { loi.hidden = false; loi.textContent = B.kiemTraThu(xe).lyDoKhoa || 'Số phải thu vừa đổi. Bấm Huỷ rồi mở lại.'; return; }
    if (kc > 30) B.ghiXe(xe, 'Lưu ý: lúc thu, định vị nhân viên cách xe ~' + kc + ' m');
    if (lp.hinhThuc === 'QR') hopQR(xe, k); else { dongLopPhu(); B.veNgay(); }
  }

  function hopQR(xe, k) {
    B.ui.lopPhu = { loai: 'qr', khoanId: k.id };
    moLopPhu('<h3>Đưa tài xế quét mã</h3>' + qrGia('BDX' + xe.ma + k.soTien) +
      '<div style="text-align:center"><div style="font-size:22px;font-weight:800">' + B.tien(k.soTien) + '</div>' +
      '<div class="nho">Nội dung: <b>BDX ' + xe.ma + '</b> · Tài khoản công ty khai thác (mẫu)</div>' +
      '<div class="nho phu">Mã minh hoạ, không quét được. Khi vận hành: VietQR chuẩn NAPAS, quét bằng mọi app ngân hàng.</div></div>' +
      '<p id="qr-trang-thai" class="nho" style="text-align:center;margin-top:8px">⏳ Đang chờ ngân hàng báo tiền về…</p>' +
      '<button class="nut-lon qr" data-hd="gia-lap-ck">Mô phỏng: tài xế đã chuyển khoản</button><button class="nut-lon phu2" data-hd="dong">Đóng (khoản vẫn chờ)</button>');
  }

  function giaLapChuyenKhoan() {
    var k = B.ui.lopPhu && B.tt.khoanCho[B.ui.lopPhu.khoanId];
    var tt = document.getElementById('qr-trang-thai');
    if (!k) { if (tt) tt.textContent = 'Khoản này không còn chờ (xe đã ra hoặc đã xác nhận).'; return; }
    tt.textContent = '🏦 Ngân hàng đang báo tiền về hệ thống…';
    setTimeout(function () {
      B.xacNhanKhoan(k);
      if (document.getElementById('qr-trang-thai')) document.getElementById('qr-trang-thai').innerHTML = '<b style="color:#16a34a">✓ Đã nhận ' + B.tien(k.soTien) + '. Xe chuyển sang vàng.</b>';
      var nutDong = document.querySelector('#dt-lop-phu [data-hd="dong"]'); if (nutDong) nutDong.textContent = 'Đóng';
      var nutGl = document.querySelector('#dt-lop-phu [data-hd="gia-lap-ck"]'); if (nutGl) nutGl.remove();
      B.veNgay();
    }, 1200);
  }

  /** Bấm chuột xử lý ngay ở pointerdown (nội dung vẽ lại liên tục); bàn phím đi qua click với detail = 0. */
  function xuLy(e) {
    if (e.type === 'click' && e.detail !== 0) return;
    var nut = e.target.closest('[data-hd]'); if (!nut || nut.disabled) return;
    if (e.type === 'pointerdown' && (nut.tagName === 'SELECT' || nut.tagName === 'INPUT')) return;
    B.tt.lucCham = Date.now();
    var hd = nut.getAttribute('data-hd'), xe = B.timXe(nut.getAttribute('data-id'));
    var bv = B.tt.baoVe;
    if (hd === 'chon' || hd === 'mo-xe') B.chonXe(nut.getAttribute('data-id'));
    else if (hd === 've') B.tt.chonXeId = null;
    else if (hd === 'di-toi' && xe) { bv.dich = xe.m; bv.mucTieuTay = xe.id; B.ghiXe(xe, 'Nhân viên thu bấm "Đi tới xe"'); }
    else if (hd === 'ghi-nhan' && xe) B.ghiNhan(xe, 'BAO_VE');
    else if (hd === 'ghi-nhan-gan') ghiNhanGan();
    else if (hd === 'mo-thu' && xe) hopThu(xe, nut.getAttribute('data-ht'));
    else if (hd === 'xac-nhan-thu') return xacNhanThu();
    else if (hd === 'gia-lap-ck') return giaLapChuyenKhoan();
    else if (hd === 'dong') dongLopPhu();
    else if (B.xuLyHuy(hd, xe, moLopPhu, dongLopPhu)) { /* sửa biển số, huỷ lượt ghi nhầm */ }
    else if (hd === 'xe-ra' && xe) { B.xeRa(xe, 'Nhân viên thu'); }
    e.preventDefault();
    B.veNgay();
  }

  function ghiNhanGan() {
    var bv = B.tt.baoVe, gan = B.tt.xe.filter(function (x) { return !x.ghiNhan && !x.gioRa && Math.abs(x.m - bv.m) <= B.cauHinh.tamNhinM; })
      .sort(function (a, b) { return Math.abs(a.m - bv.m) - Math.abs(b.m - bv.m); })[0];
    if (gan) { B.ghiNhan(gan, 'BAO_VE'); B.tt.chonXeId = gan.id; }
    else B.tt.thongBao = { noiDung: 'Không có xe mới trong ' + B.cauHinh.tamNhinM + ' m quanh bạn. Bấm vào xe trên sơ đồ để chọn và đi tới.', muc: 0, het: Date.now() + 3500 };
  }

  B.ganSuKienDienThoai = function () {
    var man = document.getElementById('dt-man');
    man.addEventListener('pointerdown', xuLy);
    man.addEventListener('click', xuLy);
    var tb = document.getElementById('dt-thong-bao');
    tb.setAttribute('data-hd', 'mo-xe');
  };
})(window.BDX);
