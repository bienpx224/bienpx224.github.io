/* Tab "Màn hình dự kiến" — phần trình bày: giới thiệu, dải "Một ca làm việc", chuyển nhóm (app / web),
   danh sách màn, khung mockup + bảng chú thích, bản in (in ra đủ mọi màn). Dựng vào #mh-goc khi trang tải xong. */
(function () {
  var MH = window.MH = window.MH || {};
  var tt = { nhom: 'app', id: 'nhan-ca', bt: null, moRong: false };
  var NHOM = {
    app: { ten: 'Ứng dụng nhân viên thu', phu: 'điện thoại Android', ic: 'ds' },
    qt: { ten: 'Hệ thống quản trị', phu: 'web, máy tính', ic: 'nha' }
  };
  var CA = [
    ['05:55', 'Quản trị', 'Chọn chế độ vận hành và biểu giá cho bãi trước giờ mở ca.', 'qt:bieu-gia'],
    ['06:00', 'Nhân viên thu', 'Đăng nhập, chọn đoạn, kiểm tra đang ở bãi, nhận tiền lẻ đầu ca.', 'app:nhan-ca'],
    ['Trong ca', 'Nhân viên thu', 'Chụp ghi xe vào; theo danh sách ra thu bằng QR, tiền mặt hoặc VETC.', 'app:ghi-xe'],
    ['Trong ca', 'Giám sát · điều hành', 'Theo dõi sơ đồ trực tiếp; nhận cảnh báo leo thang, xem bằng chứng, ghi kết luận.', 'qt:canh-bao'],
    ['14:00', 'Nhân viên thu + giám sát', 'Kết ca: đối chiếu tiền mặt, ghi chênh lệch, bàn giao xe cho ca sau.', 'app:ket-ca'],
    ['Hằng ngày · 10 ngày', 'Kế toán', 'Đối soát QR với ngân hàng, tiền mặt theo ca, VETC theo file sao kê; xem báo cáo.', 'qt:doi-soat']
  ];
  var BAN = { 'PoC': 'poc', 'Bản 1': 'b1', 'Bản 2': 'b2' };
  // Trang khách (body.ban-khach): hiện các màn chính trước, đổi nhãn giai đoạn sang lời dễ hiểu
  var CHINH = { app: ['danh-sach', 'ghi-xe', 'thu-tien', 'ma-qr'], qt: ['tong-quan', 'so-do', 'canh-bao'] };
  var TEN_BAN = { 'PoC': 'Thí điểm', 'Bản 1': 'Vận hành', 'Bản 2': 'Camera' };
  function gon() { return document.body.classList.contains('ban-khach'); }
  function loiKhach(html) {
    if (!gon()) return html;
    return html.replace(/<em([^>]*)>Bản 2<\/em>/g, '').replace(/Bản 1/g, 'giai đoạn vận hành').replace(/Bản 2/g, 'giai đoạn camera').replace(/PoC/g, 'thí điểm');
  }
  function ds(nhom) { return (nhom === 'app' ? MH.manApp : MH.manQT).slice().sort(function (a, b) { return a.thuTu - b.thuTu; }); }
  function dsHien(nhom) {
    var list = ds(nhom);
    return gon() && !tt.moRong ? list.filter(function (m) { return CHINH[nhom].indexOf(m.id) >= 0; }) : list;
  }
  function tim(nhom, id) { return ds(nhom).filter(function (m) { return m.id === id; })[0] || ds(nhom)[0]; }
  function nhan(ban) { return '<span class="nhan ' + BAN[ban] + '">' + (gon() ? TEN_BAN[ban] : ban) + '</span>'; }
  function veMan(nhom, m, bt) { return '<div class="mh-mock-' + nhom + '">' + loiKhach(m.ve.call(m, bt)) + '</div>'; }
  function benCanh(m, nhom, i, tong) {
    return loiKhach('<div class="mh-ben-dau"><span class="mh-phu mh-nho">' + NHOM[nhom].ten + ' · màn ' + (i + 1) + '/' + tong + '</span><h3>' + m.ten + '</h3>' + nhan(m.ban) +
      (m.banGhiChu ? ' <span class="mh-nho mh-phu">' + m.banGhiChu + '</span>' : '') + '</div>' +
      '<dl class="mh-ben-dl"><dt>Ai dùng</dt><dd>' + m.ai + '</dd><dt>Để làm gì</dt><dd>' + m.deLam + '</dd></dl>' +
      '<ol class="mh-chu-thich">' + m.chuThich.map(function (c, k) { return '<li data-n="' + (k + 1) + '" tabindex="0"><b class="mh-so tinh">' + (k + 1) + '</b><span>' + c + '</span></li>'; }).join('') + '</ol>');
  }

  /** Màn rộng hơn khung (điện thoại): thu nhỏ cho vừa; chạm vào khung để xem cỡ thật và cuộn ngang. */
  function vuaKhung(phongTo) {
    var khung = document.querySelector('#mh-goc .mh-mock-khung'), con = khung && khung.firstElementChild;
    if (!con || !khung.clientWidth) return;
    con.style.zoom = ''; con.style.width = '';
    var kieu = getComputedStyle(khung), cho = khung.clientWidth - parseFloat(kieu.paddingLeft) - parseFloat(kieu.paddingRight);
    var rong = tt.nhom === 'qt' ? 1062 : 362;
    var thu = cho < rong && !phongTo;
    if (thu) { con.style.width = rong + 'px'; con.style.zoom = cho / rong; }
    khung.classList.toggle('mh-thu-nho', cho < rong);
  }

  function khung() {
    return '<div class="mh-gioi-thieu"><div><h2>Màn hình dự kiến</h2><p>Hình dung ứng dụng thật khi đưa vào vận hành: <b>ứng dụng nhân viên thu</b> trên điện thoại Android và <b>hệ thống quản trị</b> trên web cho giám sát, kế toán, quản trị. ' +
      'Mọi màn dùng chung một bộ dữ liệu mẫu: bãi <b>' + MH.bai.ten + '</b>, 4 đoạn vạch A–D, 40 chỗ, ngày ' + MH.ngay + ' lúc 10:42.</p>' +
      '<p class="mh-nho mh-phu">Số trong vòng tròn trên mỗi màn tương ứng với giải thích bên phải. Nhãn ' + nhan('PoC') + ' ' + nhan('Bản 1') + ' ' + nhan('Bản 2') + ' cho biết màn có từ giai đoạn nào.</p></div>' +
      '<div class="mh-gt-mau"><span><i class="mh-cham mh-nxanh"></i>Xanh: đang miễn phí 15 phút, đếm ngược</span><span><i class="mh-cham mh-ndo mh-nhay"></i>Đỏ nhấp nháy: cần thu</span><span><i class="mh-cham mh-nvang"></i>Vàng: đã thu tới hiện tại</span><span><i class="mh-cham mh-ntim-vien"></i>Viền tím nét đứt: đỗ ngoài vạch</span>' +
      '<span class="mh-nho mh-phu">Giá: 15 phút đầu miễn phí, sau đó 50.000 đ mỗi giờ, tròn lên.</span></div></div>' +
      '<h3 class="mh-tieu">Một ca làm việc</h3><ol class="mh-ca-lam">' + CA.map(function (c) {
        var p = c[3].split(':'), m = tim(p[0], p[1]);
        return '<li><button type="button" data-mh-di="' + c[3] + '"><span class="gio">' + c[0] + '</span><span class="vai">' + c[1] + '</span><span class="nd">' + c[2] + '</span><span class="xem">Xem: ' + m.ten + ' →</span></button></li>';
      }).join('') + '</ol>' +
      '<div class="mh-tuong-tac"><div class="mh-chon-nhom" role="group" aria-label="Chọn nhóm màn hình">' + ['app', 'qt'].map(function (k) {
        return '<button type="button" data-mh-nhom="' + k + '">' + MH.ic(NHOM[k].ic, 22) + '<span><b>' + NHOM[k].ten + '</b><i>' + NHOM[k].phu + ' · ' + ds(k).length + ' màn</i></span></button>';
      }).join('') + '</div><div class="mh-ds-man" role="group" aria-label="Chọn màn hình"></div>' +
      '<div class="mh-xem"><div class="mh-mock"></div><aside class="mh-ben" aria-live="polite"></aside></div></div><div class="mh-in"></div>';
  }

  function ve(cuon) {
    var goc = document.getElementById('mh-goc'), m = tim(tt.nhom, tt.id);
    if (gon() && CHINH[tt.nhom].indexOf(m.id) < 0) tt.moRong = true;
    var list = dsHien(tt.nhom), i = list.indexOf(m);
    tt.id = m.id;
    goc.querySelector('.mh-xem').className = 'mh-xem mh-xem-' + tt.nhom;
    if (m.bienThe && !tt.bt) tt.bt = m.bienThe[0][0];
    goc.querySelectorAll('[data-mh-nhom]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mhNhom === tt.nhom ? 'true' : 'false'); });
    goc.querySelectorAll('[data-mh-nhom] i').forEach(function (el, k) { var g = k ? 'qt' : 'app'; el.textContent = NHOM[g].phu + ' · ' + ds(g).length + ' màn'; });
    goc.querySelector('.mh-ds-man').innerHTML = list.map(function (x, k) {
      return '<button type="button" data-mh-di="' + tt.nhom + ':' + x.id + '" aria-pressed="' + (x.id === m.id) + '"><span class="so">' + (k + 1) + '</span><span class="ten">' + x.ten + '</span>' + nhan(x.ban) + '</button>';
    }).join('') + (gon() ? '<button type="button" class="mh-xem-them" data-mh-them>' + (tt.moRong ? 'Chỉ xem màn chính' : 'Xem thêm ' + (ds(tt.nhom).length - list.length) + ' màn') + '</button>' : '');
    goc.querySelector('.mh-mock').innerHTML = (m.bienThe ? '<div class="mh-bien-the" role="group" aria-label="Trường hợp">' + m.bienThe.map(function (b) {
      return '<button type="button" data-mh-bt="' + b[0] + '" aria-pressed="' + (b[0] === tt.bt) + '">' + b[1] + '</button>';
    }).join('') + '</div>' : '') + '<div class="mh-mock-khung" role="region" aria-label="Mô phỏng màn hình: ' + m.ten + '">' + veMan(tt.nhom, m, tt.bt) + '</div>';
    goc.querySelector('.mh-ben').innerHTML = benCanh(m, tt.nhom, i, list.length) +
      '<div class="mh-ben-nut"><button type="button" class="nut" data-mh-di="' + tt.nhom + ':' + list[(i + list.length - 1) % list.length].id + '">‹ Màn trước</button>' +
      '<button type="button" class="nut chinh" data-mh-di="' + tt.nhom + ':' + list[(i + 1) % list.length].id + '">Màn tiếp ›</button></div>';
    vuaKhung();
    if (cuon) goc.querySelector('.mh-chon-nhom').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function chon(nhom, id, cuon) { if (nhom !== tt.nhom || id !== tt.id) tt.bt = null; tt.nhom = nhom; tt.id = id; ve(cuon); }

  /** Bản in: mọi màn của cả hai nhóm, lần lượt, kèm chú thích (chỉ dựng khi in). */
  function dungBanIn() {
    var o = '';
    ['app', 'qt'].forEach(function (nhom) {
      o += '<h2 class="mh-in-nhom">' + NHOM[nhom].ten + ' (' + NHOM[nhom].phu + ')</h2>';
      ds(nhom).forEach(function (m, i, list) {
        o += '<div class="mh-in-man mh-in-' + nhom + '"><div class="mh-in-mock">' + veMan(nhom, m, m.bienThe ? m.bienThe[0][0] : null) + '</div><div class="mh-ben">' + benCanh(m, nhom, i, list.length) + '</div></div>';
      });
    });
    document.querySelector('#mh-goc .mh-in').innerHTML = o;
  }

  function ganSuKien(goc) {
    goc.addEventListener('click', function (e) {
      var t = e.target.closest('[data-mh-di],[data-mh-nhom],[data-mh-bt],[data-mh-xe],[data-mh-them]');
      var khung = e.target.closest('.mh-thu-nho');
      if (!t && khung) { var dangThu = !!khung.firstElementChild.style.zoom; vuaKhung(dangThu); return; }
      if (!t || !goc.contains(t)) return;
      if (t.hasAttribute('data-mh-them')) {
        tt.moRong = !tt.moRong;
        if (!tt.moRong && CHINH[tt.nhom].indexOf(tt.id) < 0) { tt.id = CHINH[tt.nhom][0]; tt.bt = null; }
        ve(); return;
      }
      if (t.dataset.mhXe) { MH.xeChon = t.dataset.mhXe; ve(); var f = goc.querySelector('.mh-mock [data-mh-xe="' + MH.xeChon + '"]'); if (f) f.focus(); return; }
      if (t.dataset.mhNhom) { if (t.dataset.mhNhom !== tt.nhom) chon(t.dataset.mhNhom, dsHien(t.dataset.mhNhom)[0].id); return; }
      if (t.dataset.mhBt) { tt.bt = t.dataset.mhBt; ve(); goc.querySelector('[data-mh-bt="' + tt.bt + '"]').focus(); return; }
      var p = t.dataset.mhDi.split(':'), vung = ['.mh-ds-man', '.mh-td-menu', '.mh-ben-nut'].filter(function (v) { return t.closest(v); })[0];
      var laNut = t.classList.contains('chinh') ? '.chinh' : '';
      chon(p[0], p[1], !!t.closest('.mh-ca-lam'));
      var lai = vung && goc.querySelector('.mh-xem ' + (vung === '.mh-ben-nut' ? vung + ' button' + laNut : vung + ' [data-mh-di="' + t.dataset.mhDi + '"]'));
      if (vung === '.mh-ds-man') lai = goc.querySelector('.mh-ds-man [data-mh-di="' + t.dataset.mhDi + '"]');
      if (lai) lai.focus();
    });
    goc.addEventListener('keydown', function (e) {
      var t = e.target.closest && e.target.closest('[data-mh-xe]');
      if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    });
    // Rê chuột / tab vào một dòng chú thích ⇒ làm sáng số tương ứng trên mockup
    function sang(e, bat) {
      var li = e.target.closest && e.target.closest('.mh-xem .mh-chu-thich li');
      if (!li) return;
      goc.querySelectorAll('.mh-mock .mh-so[data-n="' + li.dataset.n + '"]').forEach(function (b) { b.classList.toggle('sang', bat); });
    }
    ['mouseover', 'focusin'].forEach(function (ev) { goc.addEventListener(ev, function (e) { sang(e, true); }); });
    ['mouseout', 'focusout'].forEach(function (ev) { goc.addEventListener(ev, function (e) { sang(e, false); }); });
    window.addEventListener('beforeprint', dungBanIn);
    window.addEventListener('resize', function () { vuaKhung(); });
    // Tab đang ẩn thì chưa đo được bề rộng: đo lại khi người xem chuyển sang tab này
    window.addEventListener('hashchange', function () { vuaKhung(); });
    document.addEventListener('click', function (e) { if (e.target.closest('nav.tab button,[data-mo-tab]')) setTimeout(vuaKhung, 0); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var goc = document.getElementById('mh-goc');
    if (!goc || !MH.manApp || !MH.manApp.length) return;
    if (!MH.ic || !MH.trinhDuyet) { goc.innerHTML = '<p class="phu">Chưa nạp đủ các tệp man-hinh-*.js của tab này.</p>'; return; }
    if (gon()) { tt.nhom = 'app'; tt.id = 'danh-sach'; }
    goc.innerHTML = loiKhach(khung());
    ganSuKien(goc);
    ve();
  });
  MH.dungBanIn = dungBanIn;
})();
