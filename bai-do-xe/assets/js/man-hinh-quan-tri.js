/* Tab "Màn hình dự kiến" — hệ thống quản trị (web), phần 1:
   khung trình duyệt + menu trái dùng chung, màn Tổng quan điều hành, Sơ đồ bãi trực tiếp, Lượt đỗ. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manQT = MH.manQT || [];
  var n = function (k) { return MH.n(k); };

  // ---------- Khung trình duyệt + menu trái ----------
  MH.trinhDuyet = function (man, noiDung) {
    var nguoi = MH.nguoi[man.nguoi || 'giamSat'];
    var menu = MH.manQT.slice().sort(function (a, b) { return a.thuTu - b.thuTu; }).map(function (m) {
      return '<button type="button" data-mh-di="qt:' + m.id + '"' + (m.id === man.id ? ' class="dang" aria-current="page"' : '') + '>' + MH.ic(m.ic, 16) + '<span>' + m.menu + '</span>' +
        (m.ban === 'Bản 2' ? '<em>Bản 2</em>' : '') + '</button>';
    }).join('');
    return '<div class="mh-td"><div class="mh-td-thanh"><i></i><i></i><i></i><span class="mh-td-tab">Quản lý điểm đỗ — ' + man.ten + '</span></div>' +
      '<div class="mh-td-than"><nav class="mh-td-menu" aria-label="Menu hệ thống quản trị (mô phỏng, bấm để chuyển màn)"><div class="mh-logo"><span>P</span>Quản lý điểm đỗ</div>' + menu + '</nav>' +
      '<div class="mh-td-chinh"><div class="mh-td-dau"><b>' + man.ten + '</b><span class="mh-o mh-o-nho">' + MH.bai.ten + ' ▾</span><span class="mh-phu">' + MH.ngay + ' · 10:42</span>' +
      '<span class="mh-chuong">' + MH.ic('chuong', 18) + '<em>2</em></span><span class="mh-nguoi"><span class="mh-avatar nho">' + nguoi.ten.split(' ').pop()[0] + '</span>' + nguoi.ten + ' · ' + nguoi.vai + '</span></div>' +
      '<div class="mh-td-nd">' + noiDung + '</div></div></div></div>';
  };
  MH.the = function (tieuDe, html, k, them) { return '<div class="mh-khoi mh-r' + (them ? ' ' + them : '') + '">' + (k ? n(k) : '') + (tieuDe ? '<h4>' + tieuDe + '</h4>' : '') + html + '</div>'; };
  MH.kpi = function (ten, so, phu, mau) { return '<div class="mh-kpi' + (mau ? ' mh-kpi-' + mau : '') + '"><span>' + ten + '</span><b>' + so + '</b><i>' + phu + '</i></div>'; };
  MH.thanhChong = function (ds) { // thanh ngang chồng nhiều phần: [[nhãn, số, màu]]
    var t = ds.reduce(function (a, x) { return a + x[1]; }, 0);
    return '<div class="mh-chong">' + ds.map(function (x) { return '<i style="width:' + (x[1] / t * 100) + '%;background:' + x[2] + '"></i>'; }).join('') + '</div>' +
      '<div class="mh-chong-cg">' + ds.map(function (x) { return '<span><i style="background:' + x[2] + '"></i>' + x[0] + ' <b>' + MH.tien(x[1]) + '</b> · ' + Math.round(x[1] / t * 100) + '%</span>'; }).join('') + '</div>';
  };
  var NN = MH.ngayNay;

  // ---------- 1. Tổng quan điều hành ----------
  MH.manQT.push({
    id: 'tong-quan', thuTu: 1, menu: 'Tổng quan', ic: 'nha', ten: 'Tổng quan điều hành', ban: 'PoC', banGhiChu: 'Nhiều bãi: Bản 1',
    ai: 'Giám sát, điều hành, ban giám đốc', deLam: 'Nắm tình hình bãi trong 5 giây: bao nhiêu xe, thu được bao nhiêu, xe nào đang chờ thu, có cảnh báo gì.',
    chuThich: ['Chỉ số chính trong ngày, cập nhật liên tục. Thẻ đỏ là việc cần làm ngay.', 'Doanh thu theo giờ trong ngày.',
      'Cơ cấu doanh thu theo hình thức thanh toán và theo loại thu (trong vạch / thu trước / ngoài vạch).',
      'Danh sách bãi với chế độ vận hành đang áp dụng, tình trạng xe và nhân viên.', 'Cảnh báo đang mở, bấm để xử lý.'],
    ve: function () {
      var doXe = MH.xe.filter(function (x) { return x.mau === 'do'; }), no = doXe.reduce(function (t, x) { return t + x.no; }, 0);
      var bai = [['Bãi mẫu', MH.bai.cheDo, '28 (26/40)', NN.doanhThu, 3, 2, '2/2', 'Đang hoạt động'],
        ['Bãi số 2', 'Đúng quy định', '31 (31/44)', 4150000, 1, 0, '2/2', 'Đang hoạt động'],
        ['Bãi số 3', 'Đúng quy định', '19 (19/36)', 2600000, 0, 1, '2/2', 'Đang hoạt động'],
        ['Bãi số 4', 'Đúng quy định', '24 (22/30)', 3350000, 2, 0, '1/2', 'Thiếu 1 nhân viên']];
      return MH.trinhDuyet(this,
        '<div class="mh-kpis mh-r">' + n(1) + MH.kpi('Xe đang đỗ', NN.dangDo, '26/40 chỗ trong vạch · 2 ngoài vạch') + MH.kpi('Doanh thu hôm nay', MH.tien(NN.doanhThu), NN.luot + ' lượt · tới 10:42', 'xanh') +
        MH.kpi('Cần thu ngay', doXe.length + ' xe', MH.tien(no) + ' đang chờ', 'do') + MH.kpi('Cảnh báo đang mở', 2, '1 đã leo thang lên giám sát', 'do') +
        MH.kpi('Thất thu hôm nay', MH.tien(NN.thatThu), NN.luotThatThu + ' lượt · đã kết luận') + MH.kpi('Nhân viên trong ca', '2/2', 'Đang gửi vị trí') + '</div>' +
        '<div class="mh-luoi-qt c21">' + MH.the('Doanh thu theo giờ · ' + MH.ngay, MH.cot(NN.theoGio, 700, 210, '#0f766e', function (v) { return MH.so(v / 1000) + 'k'; }), 2) +
        MH.the('Cơ cấu doanh thu hôm nay', '<div class="mh-nho mh-phu">Theo hình thức</div>' + MH.thanhChong([['QR', NN.theoHT.QR, '#0f766e'], ['Tiền mặt', NN.theoHT.TM, '#65a30d'], ['VETC', NN.theoHT.VETC, '#6366f1']]) +
          '<div class="mh-nho mh-phu" style="margin-top:12px">Theo loại thu</div>' + MH.thanhChong([['Trong vạch', NN.theoLoai.trong, '#0f766e'], ['Thu trước', NN.theoLoai.truoc, '#f59e0b'], ['Ngoài vạch', NN.theoLoai.ngoai, '#7c3aed']]), 3) + '</div>' +
        '<div class="mh-luoi-qt c21">' + MH.the('Các bãi <span class="nhan b1">Nhiều bãi: Bản 1</span>', '<table class="mh-bang"><tr><th>Bãi</th><th>Chế độ vận hành</th><th>Xe đang đỗ</th><th class="so">Doanh thu</th><th>Cần thu</th><th>Cảnh báo</th><th>Nhân viên</th><th>Tình trạng</th></tr>' +
          bai.map(function (b, i) {
            return '<tr' + (i === 0 ? ' class="chon"' : '') + '><td><b>' + b[0] + '</b></td><td>' + MH.cheDoChip(b[1]) + '</td><td>' + b[2] + '</td><td class="so">' + MH.tien(b[3]) + '</td><td>' + (b[4] ? '<b class="mh-cdo">' + b[4] + '</b>' : '0') +
              '</td><td>' + (b[5] ? '<span class="mh-chip mh-do">' + b[5] + '</span>' : '—') + '</td><td>' + b[6] + '</td><td>' + (b[7] === 'Đang hoạt động' ? '<span class="mh-chip mh-xanh">' : '<span class="mh-chip mh-vang">') + b[7] + '</span></td></tr>';
          }).join('') + '</table>', 4) +
        MH.the('Cảnh báo đang mở', MH.canhBao.filter(function (c) { return c.mo; }).map(function (c) {
          return '<div class="mh-cb mh-cb' + c.muc + '"><b>' + c.bs + ' · ' + c.loai + '</b><div class="mh-nho">' + c.gio + ' · ' + MH.nguoi[c.nv].ten + ' · Đoạn ' + c.doan + '</div><div class="mh-nho mh-phu">' + c.leo + '</div></div>';
        }).join('') + '<span class="mh-lien-ket">Xem tất cả cảnh báo →</span>', 5) + '</div>');
    }
  });

  // ---------- 2. Sơ đồ bãi trực tiếp ----------
  MH.panelXe = function (bs) {
    var x = MH.timXe(bs);
    var tt = x.mau === 'do' ? 'Đỏ ' + (MH.BAY_GIO - x.doTu) + ' phút · nợ ' + MH.tien(x.no) : x.mau === 'xanh' ? 'Miễn phí · còn ' + x.conMienPhi + ' phút' : x.mau === 'vang' ? 'Đã thu tới ' + MH.gio(x.thuToi) : x.thu ? 'Ngoài vạch · đã thu theo thoả thuận' : 'Ngoài vạch · không có khoản phải thu';
    return '<div class="mh-bs-lon">' + x.bs + '</div>' + MH.chipMau(x.mau, MH.TEN_MAU[x.mau]) + (x.loai ? ' <span class="mh-chip mh-cam">' + MH.TEN_LOAI[x.loai] + '</span>' : '') +
      '<div class="mh-anh-gia">' + MH.ic('cam', 22) + '<span>Ảnh lúc vào · ' + MH.gio(x.vao) + '</span></div>' +
      '<dl class="mh-dl"><dt>Mã lượt</dt><dd>BM-1812-' + (4100 + x.id) + '</dd><dt>Vị trí</dt><dd>' + (x.doan ? 'Đoạn ' + x.doan + ' · mét ' + x.vt : 'Ngoài vạch · mét ' + x.vt) + '</dd><dt>Giờ vào</dt><dd>' + MH.gio(x.vao) + ' (' + x.phut + ' phút)</dd>' +
      '<dt>Phải thu</dt><dd>' + MH.tien(x.phai) + '</dd><dt>Đã thu</dt><dd>' + MH.tien(x.thu) + (x.ht ? ' · ' + MH.TEN_HT[x.ht] : '') + '</dd><dt>Nhân viên</dt><dd>' + MH.nguoi[x.nv].ten + '</dd></dl>' +
      '<div class="mh-hop ' + (x.mau === 'do' ? 'mh-hop-do' : 'mh-hop-xam') + ' mh-nho">' + tt + '</div><span class="mh-nut mh-nut-vien-nho">Mở lượt đỗ</span> <span class="mh-nut mh-nut-vien-nho">Nhắn nhân viên</span>';
  };
  MH.manQT.push({
    id: 'so-do', thuTu: 2, menu: 'Sơ đồ trực tiếp', ic: 'map', ten: 'Sơ đồ bãi trực tiếp', ban: 'PoC', banGhiChu: 'Lớp camera: Bản 2',
    ai: 'Giám sát, điều hành', deLam: 'Xem bãi từ xa như đứng trên cao: xe theo màu, nhân viên đang ở đâu, đoạn nào kín chỗ. Bấm vào xe để xem chi tiết.',
    chuThich: ['Lọc theo màu xe và bật/tắt lớp hiển thị.', 'Tuyến phố với các đoạn vạch, số xe / sức chứa từng đoạn.',
      'Xe đỏ nhấp nháy là đang chờ thu; viền tím nét đứt là ngoài vạch. Bấm vào xe bất kỳ trên sơ đồ để xem chi tiết.', 'Nhân viên thu với vòng sai số định vị.',
      'Bảng chi tiết xe đang chọn: thời gian, tiền, ảnh, người phụ trách.', 'Công suất từng đoạn và tình trạng nhân viên.'],
    ve: function () {
      var dem = function (m) { return MH.dem(function (x) { return x.mau === m; }); };
      return MH.trinhDuyet(this,
        '<div class="mh-loc mh-r">' + n(1) + '<span class="dang">Tất cả ' + MH.xe.length + '</span><span><i class="mh-cham mh-ndo"></i>Cần thu ' + dem('do') + '</span><span><i class="mh-cham mh-nxanh"></i>Miễn phí ' + dem('xanh') +
        '</span><span><i class="mh-cham mh-nvang"></i>Đã thu ' + dem('vang') + '</span><span><i class="mh-cham mh-ntim"></i>Ngoài vạch ' + dem('tim') + '</span><span class="tach"></span><span class="bat">☑ Nhân viên</span><span class="bat">☑ Vòng sai số</span><span>☐ Camera <em class="nhan b2">Bản 2</em></span></div>' +
        '<div class="mh-luoi-qt c31"><div class="mh-khoi mh-r mh-sodo-qt">' + n(2) +
        '<span class="mh-dinh" style="top:19%;left:16%">' + n(3) + '</span><span class="mh-dinh" style="top:34%;left:79%">' + n(4) + '</span>' +
        MH.soDoHaiHang({ nv: ['An', 'Bình'], bam: true, chon: MH.xeChon || '30K-019.66' }) +
        '<div class="mh-chu-giai"><span><i class="mh-cham mh-nxanh"></i>Miễn phí (đếm ngược)</span><span><i class="mh-cham mh-ndo"></i>Cần thu (nhấp nháy)</span><span><i class="mh-cham mh-nvang"></i>Đã thu</span><span><i class="mh-cham mh-ntim-vien"></i>Ngoài vạch</span><span><i class="mh-cham mh-nxanhduong"></i>Nhân viên + vòng sai số</span></div></div>' +
        '<div class="mh-khoi mh-r" data-mh-panel-xe>' + n(5) + MH.panelXe(MH.xeChon || '30K-019.66') + '</div></div>' +
        MH.the('Công suất đoạn và nhân viên', '<div class="mh-doan-cs">' + MH.doan.map(function (d) {
          var c = MH.dem(function (x) { return x.doan === d.id; });
          return '<div><b>Đoạn ' + d.id + '</b><span class="mh-thanh"><i style="width:' + c / d.cho * 100 + '%"></i></span><span>' + c + '/' + d.cho + ' chỗ · ' + MH.nguoi[d.nv].ten + '</span></div>';
        }).join('') + '<div><b>Nhân viên</b><span>● Nguyễn Văn An: cách bốt 11 m, ±15 m, 10:42:05</span><span>● Trần Thị Bình: đoạn C, ±8 m, 10:42:11</span></div></div>', 6));
    }
  });

  // ---------- 3. Lượt đỗ ----------
  MH.manQT.push({
    id: 'luot-do', thuTu: 3, menu: 'Lượt đỗ', ic: 'xe', ten: 'Lượt đỗ', ban: 'PoC', banGhiChu: 'Xuất Excel: Bản 1',
    ai: 'Giám sát, kế toán', deLam: 'Tra cứu mọi lượt đỗ: tìm theo biển số, lọc theo đoạn, trạng thái, loại thu, nhân viên; mở từng lượt để xem toàn bộ dòng thời gian.',
    chuThich: ['Tìm theo biển số hoặc mã lượt; lọc theo ngày, đoạn, trạng thái, loại thu, nhân viên.', 'Ảnh chụp lúc ghi nhận, bấm để phóng to.',
      'Loại thu: trong vạch hoặc ngoài vạch; khoản thu khác quy định (nếu bãi cho phép) có nhãn riêng.', 'Trạng thái và cờ cần xem lại (thất thu, đã huỷ). Lượt ghi nhầm được huỷ khi giám sát duyệt, vẫn còn trong danh sách.', 'Dòng thời gian đầy đủ của lượt đang chọn: ai làm gì, lúc nào, ở đâu.'],
    ve: function () {
      var r = [['4109', '51F-302.88', 'B', '10:36', '—', 0, 0, '—', 'Trong vạch', ['xanh', 'Miễn phí'], 'An', 1],
        ['4103', '30K-019.66', 'A', '10:18', '—', 50000, 0, '—', 'Trong vạch', ['do', 'Cần thu'], 'An'],
        ['4100', '30A-123.45', 'A', '08:38', '—', 150000, 100000, 'QR', 'Trong vạch', ['do', 'Thu bù'], 'An'],
        ['4116', '30H-551.02', 'C', '10:20', '—', 50000, 0, '—', 'Trong vạch', ['do', 'Cần thu'], 'Bình'],
        ['4108', '30H-318.40', 'Ngoài', '10:12', '—', 0, 0, '—', 'Ngoài vạch', ['tim', 'Ngoài vạch'], 'An'],
        ['4104', '30G-456.78', 'A', '10:31', '—', 0, 0, '—', 'Trong vạch', ['xanh', 'Miễn phí'], 'An'],
        ['4089', '29C-772.06', 'C', '10:21', '10:30', 0, 0, '—', 'Trong vạch', ['xam', 'Đã huỷ · ghi trùng'], 'Bình'],
        ['4078', '30K-118.27', 'Ngoài', '09:35', '10:05', 0, 0, '—', 'Ngoài vạch', ['xam', 'Đã ra'], 'An'],
        ['4071', '30A-551.90', 'A', '09:20', '10:12', 50000, 50000, 'QR', 'Trong vạch', ['xam', 'Đã ra'], 'An'],
        ['4062', '30E-301.44', 'B', '09:02', '09:51', 50000, 0, '—', 'Trong vạch', ['do', 'Thất thu'], 'An'],
        ['4105', '30L-667.30', 'A', '09:48', '—', 50000, 50000, 'VETC', 'Trong vạch', ['vang', 'Đã thu'], 'An']];
      return MH.trinhDuyet(this,
        '<div class="mh-loc mh-r">' + n(1) + '<span class="mh-o mh-o-tim">' + MH.ic('tim', 14) + ' Biển số, mã lượt…</span><span>Ngày: 18/12/2026 ▾</span><span>Đoạn: Tất cả ▾</span><span>Trạng thái: Tất cả ▾</span><span>Loại thu: Tất cả ▾</span><span>Nhân viên: Tất cả ▾</span><span class="tach"></span><span class="mh-nut mh-nut-vien-nho">' + MH.ic('tai', 14) + ' Xuất Excel</span></div>' +
        '<div class="mh-khoi mh-r">' + '<span class="mh-dinh" style="top:12px;left:4px">' + n(2) + '</span><span class="mh-dinh" style="top:12px;left:64%">' + n(3) + '</span><span class="mh-dinh" style="top:12px;left:75%">' + n(4) + '</span>' +
        '<table class="mh-bang"><tr><th>Ảnh</th><th>Mã lượt</th><th>Biển số</th><th>Đoạn</th><th>Vào</th><th>Ra</th><th class="so">Phải thu</th><th class="so">Đã thu</th><th>Hình thức</th><th>Loại thu</th><th>Trạng thái</th><th>Nhân viên</th></tr>' +
        r.map(function (x) {
          return '<tr' + (x[11] ? ' class="chon"' : '') + '><td><span class="mh-anh-nho">' + MH.ic('xe', 14) + '</span></td><td>BM-1812-' + x[0] + '</td><td><b>' + x[1] + '</b></td><td>' + x[2] + '</td><td>' + x[3] + '</td><td>' + x[4] + '</td><td class="so">' + MH.so(x[5]) +
            '</td><td class="so">' + MH.so(x[6]) + '</td><td>' + x[7] + '</td><td>' + (x[8] === 'Trong vạch' ? x[8] : '<span class="mh-chip ' + 'mh-tim' + '">' + x[8] + '</span>') + '</td><td>' + MH.chipMau(x[9][0], x[9][1]) + '</td><td>' + MH.nguoi[x[10]].ten + '</td></tr>';
        }).join('') + '</table><div class="mh-phan-trang"><span>Hiển thị 11 / ' + NN.luot + ' lượt hôm nay</span><span>‹ 1 2 3 4 5 6 7 ›</span></div></div>' +
        MH.the('Dòng thời gian · BM-1812-4109 · 51F-302.88', '<div class="mh-tl-ngang">' + [['10:36:05', 'Ghi nhận xe vào', 'Nguyễn Văn An · Đoạn B · ảnh · vị trí ±12 m'], ['10:51', 'Hết miễn phí', 'Xe chuyển đỏ, hiện trên danh sách cần thu'],
          ['—', 'Thu tiền', 'QR tự xác nhận hoặc tiền mặt'], ['—', 'Xe ra', 'Đóng lượt']].map(function (t, i) {
          return '<div' + (i > 0 ? ' class="sau"' : '') + '><b>' + t[0] + '</b><span>' + t[1] + '</span><i>' + t[2] + '</i></div>';
        }).join('') + '</div>', 5));
    }
  });
})();
