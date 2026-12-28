/* Tab "Màn hình dự kiến" — hệ thống quản trị (web), phần 3:
   Báo cáo, Cấu hình bãi & đoạn vạch, Biểu giá & chế độ vận hành. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manQT = MH.manQT || [];
  var n = function (k) { return MH.n(k); };
  var k = function (v) { return MH.so(v * 1000); };

  // ---------- 7. Báo cáo ----------
  // Ngày · lượt · trong vạch · thu trước · ngoài vạch · QR · tiền mặt · thất thu (nghìn đồng); VETC = tổng − QR − tiền mặt
  var NGAY = [['T7 12/12', 226, 12150, 0, 0, 7300, 3950, 150], ['CN 13/12', 241, 13100, 0, 0, 7900, 4200, 100], ['T2 14/12', 198, 10600, 0, 0, 6500, 3400, 200],
    ['T3 15/12', 205, 10500, 0, 0, 6450, 3300, 100], ['T4 16/12', 201, 10250, 0, 0, 6300, 3250, 50], ['T5 17/12', 209, 10700, 0, 0, 6600, 3650, 100], ['T6 18/12*', 71, 3800, 0, 0, 2350, 1200, 50]];
  MH.manQT.push({
    id: 'bao-cao', thuTu: 7, menu: 'Báo cáo', ic: 'cot', ten: 'Báo cáo', nguoi: 'keToan', ban: 'Bản 1',
    ai: 'Kế toán, ban giám đốc', deLam: 'Doanh thu theo ngày, bãi, hình thức thanh toán; thất thu; hiệu suất từng nhân viên. Mọi khoản thu đều có mặt, tách theo loại thu.',
    chuThich: ['Chọn kỳ, bãi, cách nhóm (ngày / ca / nhân viên); xuất Excel đúng như bảng đang xem.', 'Chỉ số tổng của kỳ.',
      'Bảng theo ngày: ba cột loại thu (trong vạch / thu trước / ngoài vạch) luôn có, bãi chạy chế độ Đúng quy định thì hai cột sau bằng 0.',
      'Theo hình thức thanh toán và thất thu.', 'Hiệu suất nhân viên: lượt, tiền, loại thu, thất thu, cảnh báo.'],
    ve: function () {
      var T = [0, 0, 0, 0, 0, 0, 0, 0];
      var dong = NGAY.map(function (r) {
        var tong = r[2] + r[3] + r[4], vetc = tong - r[5] - r[6];
        [r[1], r[2], r[3], r[4], tong, r[5], r[6], vetc].forEach(function (v, i) { T[i] += v; });
        return '<tr><td>' + r[0] + '</td><td class="so">' + r[1] + '</td><td class="so">' + k(r[2]) + '</td><td class="so">' + k(r[3]) + '</td><td class="so">' + k(r[4]) + '</td><td class="so"><b>' + k(tong) + '</b></td><td class="so">' + k(r[5]) + '</td><td class="so">' + k(r[6]) + '</td><td class="so">' + k(vetc) + '</td><td class="so mh-cdo">' + k(r[7]) + '</td></tr>';
      }).join('');
      var thatThu = NGAY.reduce(function (a, r) { return a + r[7]; }, 0);
      return MH.trinhDuyet(this,
        '<div class="mh-loc mh-r">' + n(1) + '<span>Kỳ: 12/12–18/12/2026 ▾</span><span>Bãi: ' + MH.bai.ten + ' ▾</span><span>Nhóm theo: Ngày ▾</span><span class="tach"></span><span class="mh-nut mh-nut-chinh-nho">' + MH.ic('tai', 14) + ' Xuất Excel</span></div>' +
        '<div class="mh-kpis mh-r">' + n(2) + MH.kpi('Doanh thu kỳ', MH.tien(T[4] * 1000), T[0] + ' lượt', 'xanh') + MH.kpi('Thu trước', MH.tien(T[2] * 1000), 'chế độ Đúng quy định: không thu trước') + MH.kpi('Ngoài vạch', MH.tien(T[3] * 1000), 'chế độ Đúng quy định: không thu') +
        MH.kpi('Thất thu', MH.tien(thatThu * 1000), (thatThu / (T[4] + thatThu) * 100).toFixed(1).replace('.', ',') + '% doanh thu', 'do') + MH.kpi('Thời gian đỗ TB', '58 phút', 'gồm cả lượt miễn phí') + '</div>' +
        MH.the('Theo ngày (đơn vị: đồng)', '<table class="mh-bang"><tr><th>Ngày</th><th class="so">Lượt</th><th class="so">Trong vạch</th><th class="so">Thu trước</th><th class="so">Ngoài vạch</th><th class="so">Tổng thu</th><th class="so">QR</th><th class="so">Tiền mặt</th><th class="so">VETC</th><th class="so">Thất thu</th></tr>' + dong +
          '<tr class="tong"><td>Cộng</td>' + T.map(function (v, i) { return '<td class="so">' + (i ? k(v) : v) + '</td>'; }).join('') + '<td class="so mh-cdo">' + k(thatThu) + '</td></tr></table>' +
          '<div class="mh-nho mh-phu" style="margin-top:6px">* 18/12 tính tới 10:42. Chế độ vận hành cả kỳ: Đúng quy định.</div>', 3) +
        '<div class="mh-luoi-qt c12">' + MH.the('Doanh thu theo ngày', MH.cot(NGAY.map(function (r) { return [r[0].split(' ')[1].replace('*', ''), (r[2] + r[3] + r[4]) * 1000]; }), 520, 180, '#0f766e', function (v) { return MH.so(v / 1e6 * 10 | 0).replace(/(\d)$/, ',$1') + 'tr'; }), 4) +
          MH.the('Theo nhân viên · 18/12 tới 10:42', '<table class="mh-bang"><tr><th>Nhân viên</th><th class="so">Lượt</th><th class="so">Trong vạch</th><th class="so">Thu trước</th><th class="so">Ngoài vạch</th><th class="so">Tổng</th><th class="so">Thất thu</th><th class="so">Cảnh báo</th></tr>' +
            MH.ngayNay.theoNV.map(function (v) {
              return '<tr><td>' + MH.nguoi[v.nv].ten + '</td><td class="so">' + v.luot + '</td><td class="so">' + MH.so(v.tien - v.truoc - v.ngoai) + '</td><td class="so">' + MH.so(v.truoc) + '</td><td class="so">' + MH.so(v.ngoai) + '</td><td class="so"><b>' + MH.so(v.tien) + '</b></td><td class="so">' + (v.nv === 'An' ? '50.000' : '0') + '</td><td class="so">' + v.canhBao + '</td></tr>';
            }).join('') + '</table>', 5) + '</div>');
    }
  });

  // ---------- 8. Cấu hình bãi & đoạn vạch ----------
  MH.manQT.push({
    id: 'cau-hinh-bai', thuTu: 8, menu: 'Bãi & đoạn vạch', ic: 'map', ten: 'Cấu hình bãi & đoạn vạch', nguoi: 'quanTri', ban: 'Bản 1', banGhiChu: 'PoC: nhập toạ độ tay · gắn camera: Bản 2',
    ai: 'Quản trị', deLam: 'Khai báo bãi đúng như ngoài đường: vẽ từng đoạn vạch trên bản đồ, sức chứa, nhân viên phụ trách, camera gắn với đoạn.',
    chuThich: ['Công cụ vẽ: thêm đoạn vạch, kéo hai đầu đoạn, đặt bốt, đặt camera.', 'Bản đồ tuyến phố; đoạn đang sửa có hai điểm kéo ở hai đầu. Camera và vùng nhìn hiện khi bật Bản 2.',
      'Thông tin đoạn: chiều dài tính từ bản vẽ, sức chứa ước tính = dài / 4,5 m (sửa được), camera gắn, người phụ trách mặc định.', 'Danh sách đoạn của bãi và thông tin chung: tài khoản nhận tiền, phạm vi nhận ca.'],
    ve: function () {
      var s = 876 / 116, X = function (m) { return (12 + (m - 106) * s).toFixed(1); }; // hàng 2: mét 106–222
      return MH.trinhDuyet(this,
        '<div class="mh-loc mh-r">' + n(1) + '<span class="dang">✎ Vẽ đoạn vạch</span><span>⤧ Sửa điểm</span><span>▣ Đặt bốt</span><span>◉ Thêm camera <em class="nhan b2">Bản 2</em></span><span class="tach"></span><span class="mh-nut mh-nut-vien-nho">Huỷ</span><span class="mh-nut mh-nut-chinh-nho">Lưu bản vẽ</span></div>' +
        '<div class="mh-luoi-qt c31"><div class="mh-khoi mh-r mh-sodo-qt">' + n(2) + MH.soDoHaiHang({ cam: true, them2: '<rect x="' + X(172) + '" y="38" width="' + (45 * s).toFixed(1) + '" height="36" fill="#2563eb" fill-opacity=".12" stroke="#2563eb" stroke-width="2"/>' +
        [172, 217].map(function (m) { return '<circle cx="' + X(m) + '" cy="69" r="7" fill="#fff" stroke="#2563eb" stroke-width="3"/>'; }).join('') }) + '</div>' +
        MH.the('Đoạn D', '<div class="mh-nhan-o">Tên đoạn</div><div class="mh-o">Đoạn D</div><div class="mh-luoi2"><div><div class="mh-nhan-o">Từ mét</div><div class="mh-o">172</div></div><div><div class="mh-nhan-o">Đến mét</div><div class="mh-o">217</div></div></div>' +
          '<div class="mh-luoi2"><div><div class="mh-nhan-o">Chiều dài</div><div class="mh-o">45 m</div></div><div><div class="mh-nhan-o">Sức chứa</div><div class="mh-o">10 xe</div></div></div>' +
          '<div class="mh-nhan-o">Camera gắn <em class="nhan b2">Bản 2</em></div><div class="mh-o">C4 · cột đèn số 18 ▾</div><div class="mh-nhan-o">Phụ trách mặc định</div><div class="mh-o">Trần Thị Bình ▾</div>', 3) + '</div>' +
        '<div class="mh-luoi-qt c21">' + MH.the('Đoạn vạch của bãi', '<table class="mh-bang"><tr><th>Đoạn</th><th>Vị trí</th><th class="so">Dài</th><th class="so">Sức chứa</th><th>Camera</th><th>Phụ trách</th><th>Trạng thái</th></tr>' +
          MH.doan.map(function (d, i) { return '<tr' + (d.id === 'D' ? ' class="chon"' : '') + '><td><b>' + d.id + '</b></td><td>mét ' + d.tu + '–' + d.den + '</td><td class="so">' + (d.den - d.tu) + ' m</td><td class="so">' + d.cho + '</td><td>C' + (i + 1) + '</td><td>' + MH.nguoi[d.nv].ten + '</td><td><span class="mh-chip mh-xanh">Đang dùng</span></td></tr>'; }).join('') +
          '<tr class="tong"><td colspan="2">Cộng 4 đoạn</td><td class="so">180 m</td><td class="so">40</td><td colspan="3"></td></tr></table>', 4) +
        MH.the('Thông tin bãi', '<dl class="mh-dl mh-dl-rong"><dt>Tên bãi</dt><dd>' + MH.bai.ten + '</dd><dt>Tuyến</dt><dd>220 m, một phía đường</dd><dt>Bốt</dt><dd>mét 103, giữa đoạn B và C</dd><dt>Phạm vi nhận ca</dt><dd>150 m quanh bốt</dd>' +
          '<dt>Tài khoản nhận tiền</dt><dd>Tài khoản công ty · bãi mẫu</dd><dt>Chế độ vận hành</dt><dd>' + MH.cheDoChip(MH.bai.cheDo) + '</dd></dl>', 0) + '</div>');
    }
  });

  // ---------- 9. Biểu giá & chế độ vận hành ----------
  MH.manQT.push({
    id: 'bieu-gia', thuTu: 9, menu: 'Biểu giá & chế độ', ic: 'banh', ten: 'Biểu giá & chế độ vận hành', nguoi: 'quanTri', ban: 'PoC', banGhiChu: 'Nhiều biểu giá, khung giờ, ngày lễ: Bản 1',
    ai: 'Quản trị (theo quyết định của công ty)', deLam: 'Đặt cách tính tiền và cách thu cho từng bãi. Đổi chế độ vận hành có hiệu lực ngay và được ghi nhật ký.',
    chuThich: ['Chế độ vận hành từng bãi: chuyển ngay bằng một nút; có hiệu lực tức thì cho mọi thao tác thu.', 'Hai chế độ khác nhau ở việc nhân viên được bấm thu khi nào. Báo cáo luôn có đủ mọi khoản thu, tách theo loại.',
      'Biểu giá: miễn phí đầu, độ dài block, giá mỗi block, cách làm tròn. Ví dụ tính sẵn để kiểm tra.', 'Ngưỡng cảnh báo và người nhận khi leo thang.', 'Nhật ký thay đổi cấu hình: ai đổi, lúc nào, từ gì sang gì, lý do.'],
    ve: function () {
      var bai = [[MH.bai.ten, 'Đúng quy định'], ['Bãi số 2', 'Đúng quy định'], ['Bãi số 3', 'Đúng quy định'], ['Bãi số 4', 'Đúng quy định']];
      var gat = function (cd) { return '<span class="mh-gat"><span' + (cd === 'Đúng quy định' ? ' class="bat dqd"' : '') + '>Đúng quy định</span><span' + (cd !== 'Đúng quy định' ? ' class="bat tt"' : '') + '>Theo thực tế bãi</span></span>'; };
      var vd = [[14, 'Miễn phí'], [16, '50.000 đ'], [60, '50.000 đ'], [61, '100.000 đ'], [121, '150.000 đ']];
      return MH.trinhDuyet(this,
        '<div class="mh-luoi-qt c11">' + MH.the('Chế độ vận hành theo bãi', bai.map(function (b) { return '<div class="mh-hang mh-dong-bai"><b>' + b[0] + '</b>' + gat(b[1]) + '</div>'; }).join('') +
          '<div class="mh-nho mh-phu" style="margin-top:6px">Đổi chế độ: có hiệu lực ngay, ghi vào nhật ký thay đổi cấu hình.</div>', 1) +
        MH.the('Hai chế độ khác nhau thế nào', '<div class="mh-hai-cd"><div class="dqd"><b>Đúng quy định</b><ul><li>Chỉ thu xe trong vạch</li><li>Chỉ thu sau 15 phút miễn phí</li><li>Số tiền đúng biểu giá</li><li>' + MH.ic('khoa', 13) + ' Nút thu khoá với xe xanh và xe ngoài vạch</li></ul></div>' +
          '<div class="tt"><b>Theo thực tế bãi</b><ul><li>Được thu trước khi tài xế đồng ý</li><li>Được thu xe ngoài vạch theo thoả thuận</li><li>Bắt buộc chọn lý do</li><li>Không bao giờ vượt biểu giá</li></ul></div></div>' +
          '<div class="mh-hop mh-hop-xanh mh-nho" style="margin-top:8px">Cả hai chế độ: mọi khoản thu đều được ghi đủ, báo cáo luôn tách ba loại <b>trong vạch / thu trước / ngoài vạch</b>.</div>', 2) + '</div>' +
        '<div class="mh-luoi-qt c11">' + MH.the('Biểu giá ô tô con · hiệu lực từ 01/12/2026', '<div class="mh-block"><span class="mp" style="flex:24">15 phút<br>miễn phí</span><span style="flex:45">Giờ 1<br><b>50.000</b></span><span style="flex:60">Giờ 2<br><b>100.000</b></span><span style="flex:60">Giờ 3<br><b>150.000</b></span><span class="tiep" style="flex:20">…</span></div>' +
          '<div class="mh-luoi4"><div><div class="mh-nhan-o">Miễn phí đầu</div><div class="mh-o">15 phút</div></div><div><div class="mh-nhan-o">Độ dài block</div><div class="mh-o">60 phút</div></div><div><div class="mh-nhan-o">Giá mỗi block</div><div class="mh-o">50.000 đ</div></div><div><div class="mh-nhan-o">Làm tròn</div><div class="mh-o">Lên cả block ▾</div></div></div>' +
          '<div class="mh-vd">Kiểm tra nhanh: ' + vd.map(function (v) { return '<span>' + v[0] + ' phút → <b>' + v[1] + '</b></span>'; }).join('') + '</div>', 3) +
        MH.the('Ngưỡng cảnh báo', '<dl class="mh-dl mh-dl-rong"><dt>Xe đỏ quá</dt><dd>5 phút</dd><dt>Nhân viên cách xe hơn</dt><dd>25 m (định vị sai số 5–20 m)</dd><dt>Leo thang sau thêm</dt><dd>3 phút → Giám sát Phạm Minh Đức</dd><dt>Mất định vị trong ca quá</dt><dd>5 phút</dd><dt>Gửi qua</dt><dd>Thông báo đẩy trên app + màn hình điều hành</dd></dl>', 4) + '</div>' +
        MH.the('Nhật ký thay đổi cấu hình', '<table class="mh-bang"><tr><th>Thời điểm</th><th>Người đổi</th><th>Mục</th><th>Thay đổi</th><th>Lý do</th></tr>' +
          MH.nhatKyCauHinh.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><b>' + r[3] + '</b></td><td>' + r[4] + '</td></tr>'; }).join('') + '</table>', 5));
    }
  });
})();
