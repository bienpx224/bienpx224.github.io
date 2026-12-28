/* Tab "Màn hình dự kiến" — hệ thống quản trị (web), phần 2:
   Thu tiền & đối soát, Nhân viên & ca trực, Cảnh báo & xử lý. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manQT = MH.manQT || [];
  var n = function (k) { return MH.n(k); };
  var bang = function (dau, dong) { return '<table class="mh-bang"><tr>' + dau.map(function (d) { return '<th' + (/^\$/.test(d) ? ' class="so">' + d.slice(1) : '>' + d) + '</th>'; }).join('') + '</tr>' + dong.join('') + '</table>'; };
  var tr = function (o, so) { return '<tr>' + o.map(function (c, i) { return '<td' + (so && so.indexOf(i) >= 0 ? ' class="so"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; };

  // ---------- 4. Thu tiền & đối soát ----------
  MH.manQT.push({
    id: 'doi-soat', thuTu: 4, menu: 'Thu tiền & đối soát', ic: 'tien', ten: 'Thu tiền & đối soát', nguoi: 'keToan', ban: 'Bản 1', banGhiChu: 'Xem QR đã xác nhận: PoC',
    ai: 'Kế toán', deLam: 'Khớp từng đồng: QR với báo có ngân hàng, tiền mặt với số nộp cuối ca, VETC với file sao kê kỳ 10 ngày. Khoản lệch dồn vào một hàng chờ xử lý.',
    chuThich: ['Tóm tắt ba nguồn tiền và số khoản cần xử lý.', 'QR: mỗi báo có của ngân hàng được khớp tự động với lượt đỗ theo mã nội dung.',
      'Hàng chờ xử lý: chuyển sai số tiền, khoản có trên app mà không có trong sao kê, khoản cần hoàn.', 'Tiền mặt theo ca: ghi nhận trên app so với thực nộp, người xác nhận, ca đã khoá.',
      'VETC chưa có kết nối trực tiếp: nhập file sao kê mỗi kỳ 10 ngày, hệ thống so với khoản nhân viên ghi, tách phí VETC giữ lại.'],
    ve: function () {
      var ch = function (m, t) { return '<span class="mh-chip mh-' + m + '">' + t + '</span>'; };
      return MH.trinhDuyet(this,
        '<div class="mh-kpis mh-r">' + n(1) + MH.kpi('QR hôm nay', MH.tien(2350000), '47 khoản · khớp tự động 47/49 báo có', 'xanh') + MH.kpi('Tiền mặt ca 17/12', '3.630.000 đ', 'Ghi nhận 3.650.000 · chênh −20.000') +
        MH.kpi('VETC kỳ 01–10/12', '3.050.000 đ', 'Sao kê 61 GD · app ghi 62 khoản') + MH.kpi('Cần xử lý', 3, '2 QR · 1 VETC', 'do') + '</div>' +
        '<div class="mh-luoi-qt c11">' + MH.the('QR ↔ báo có ngân hàng · hôm nay', bang(['Giờ báo', '$Số tiền', 'Nội dung', 'Lượt', 'Kết quả'], [
          tr(['10:41:55', '100.000', 'DX30E112', '4111 · 30E-112.09', ch('xanh', 'Khớp')], [1]), tr(['10:36:48', '50.000', 'DX88A210', '4095 · 88A-210.54', ch('xanh', 'Khớp')], [1]),
          tr(['10:22:07', '100.000', 'DX30G604', '4118 · 30G-604.33', ch('xanh', 'Khớp')], [1]), tr(['10:19:31', '50.000', 'DX29A88B', '4102 · 29A-882.10', ch('xanh', 'Khớp')], [1]),
          tr(['09:58:10', '40.000', 'DX3K7M1Q', '4083 · 30F-662.15', ch('do', 'Sai số tiền')], [1])]) + '<div class="mh-nho mh-phu" style="margin-top:6px">49 báo có · 47 khớp tự động (2.350.000 đ) · 2 cần xử lý</div>', 2) +
        MH.the('Cần xử lý (3)', [['do', 'QR thiếu tiền', '30F-662.15 · 09:58 · chuyển 40.000 / phải 50.000', 'Ghi thiếu 10.000 · Giao thu bù'],
          ['vang', 'VETC không có trong sao kê', '30E-205.13 · 06/12 · Nguyễn Văn An · 50.000', 'Hỏi nhân viên · Ghi chênh lệch'],
          ['cam', 'Tiền về sau khi đóng lượt', '30E-301.44 · 50.000 đ về lúc 10:31, lượt đã đóng 09:51 (đang ghi thất thu)', 'Gắn vào lượt · Ghi chú']].map(function (c) {
          return '<div class="mh-xu-ly"><span class="mh-chip mh-' + c[0] + '">' + c[1] + '</span><div class="mh-nho">' + c[2] + '</div><div class="mh-nho mh-cxanhduong">' + c[3] + '</div></div>';
        }).join(''), 3) + '</div>' +
        '<div class="mh-luoi-qt c11">' + MH.the('Tiền mặt theo ca', bang(['Ngày · ca', 'Nhân viên', '$Ghi nhận', '$Thực nộp', '$Chênh', 'Trạng thái'], [
          tr(['17/12 sáng', 'Nguyễn Văn An', '1.200.000', '1.200.000', '0', ch('xam', 'Đã khoá')], [2, 3, 4]), tr(['17/12 sáng', 'Trần Thị Bình', '1.000.000', '980.000', '<b class="mh-cdo">−20.000</b>', ch('vang', 'Có lý do')], [2, 3, 4]),
          tr(['17/12 chiều', 'Lê Văn Cường', '1.450.000', '1.450.000', '0', ch('xam', 'Đã khoá')], [2, 3, 4]), tr(['18/12 sáng', 'Nguyễn Văn An', '650.000', '—', '—', ch('xanhduong', 'Đang trong ca')], [2, 3, 4]),
          tr(['18/12 sáng', 'Trần Thị Bình', '550.000', '—', '—', ch('xanhduong', 'Đang trong ca')], [2, 3, 4])]) + '<div class="mh-nho mh-phu" style="margin-top:6px">Người xác nhận ca 17/12: Phạm Minh Đức (giám sát)</div>', 4) +
        MH.the('VETC · kỳ 01/12–10/12/2026', '<div class="mh-tep">' + MH.ic('tep', 20) + '<div><b>sao-ke-vetc-01-10-12-2026.xlsx</b><div class="mh-nho mh-phu">Đỗ Thu Hằng nhập 11/12 08:40 · 61 giao dịch</div></div></div>' +
          '<dl class="mh-dl mh-dl-rong"><dt>Nhân viên ghi trên app</dt><dd>62 khoản · 3.100.000 đ</dd><dt>Sao kê VETC</dt><dd>61 giao dịch · 3.050.000 đ</dd><dt>Phí VETC giữ lại</dt><dd>61.000 đ</dd><dt>Tiền VETC chuyển về</dt><dd>2.989.000 đ</dd>' +
          '<dt>Lệch</dt><dd class="mh-cdo">1 khoản · 50.000 đ (đang xử lý)</dd></dl><span class="mh-nut mh-nut-chinh-nho">' + MH.ic('tai', 14) + ' Nhập sao kê kỳ 11–20/12</span> <span class="mh-nho mh-phu">kỳ tiếp theo chốt 20/12</span>', 5) + '</div>');
    }
  });

  // ---------- 5. Nhân viên & ca trực ----------
  MH.manQT.push({
    id: 'nhan-vien', thuTu: 5, menu: 'Nhân viên & ca trực', ic: 'nhom', ten: 'Nhân viên & ca trực', ban: 'Bản 1', banGhiChu: 'Vị trí nhân viên khi mở app: PoC',
    ai: 'Giám sát, quản trị', deLam: 'Xếp ca, giao đoạn phụ trách, biết ai đang trong ca và xem lại đường đi của nhân viên khi cần làm rõ một sự việc.',
    chuThich: ['Lịch ca tuần: ai trực ca nào, phụ trách đoạn nào. Hôm nay được tô nổi.', 'Tình trạng nhân viên lúc này: trong ca, gửi vị trí lần cuối, sai số, pin.',
      'Lịch sử vị trí: phát lại đường đi trong ca trên sơ đồ, kèm các mốc tới xe.', 'Chỉ số trong ca để so sánh, không tự kết luận.'],
    ve: function () {
      var ngay = ['T2 14/12', 'T3 15/12', 'T4 16/12', 'T5 17/12', 'T6 18/12', 'T7 19/12', 'CN 20/12'];
      var lich = { An: ['S·A–B', 'S·A–B', 'Nghỉ', 'S·A–B', 'S·A–B', 'C·A–D', 'C·A–D'], 'Bình': ['S·C–D', 'Nghỉ', 'S·C–D', 'S·C–D', 'S·C–D', 'S·A–B', 'Nghỉ'], 'Cường': ['C·A–D', 'C·A–D', 'C·A–D', 'C·A–D', 'C·A–D', 'Nghỉ', 'S·A–B'] };
      var o = function (v) { return '<span class="mh-ca ' + (v[0] === 'S' ? 'sang' : v[0] === 'C' ? 'chieu' : 'nghi') + '">' + (v === 'Nghỉ' ? 'Nghỉ' : (v[0] === 'S' ? 'Sáng ' : 'Chiều ') + v.slice(2)) + '</span>'; };
      var dai = 700, tu = -4, den = 108, s = (dai - 24) / (den - tu), X = function (m) { return (12 + (m - tu) * s).toFixed(1); };
      var vet = [[103, 100], [96, 96], [80, 92], [62, 90], [55, 96], [70, 100], [92, 96], [40, 90], [25, 92], [16, 88], [10, 96], [30, 100], [60, 96], [92, 92]];
      return MH.trinhDuyet(this,
        '<div class="mh-luoi-qt c21">' + MH.the('Lịch ca tuần 14/12–20/12 · ' + MH.bai.ten, '<table class="mh-bang mh-lich"><tr><th>Nhân viên</th>' + ngay.map(function (d, i) { return '<th' + (i === 4 ? ' class="nay"' : '') + '>' + d + '</th>'; }).join('') + '</tr>' +
          ['An', 'Bình', 'Cường'].map(function (k) { return '<tr><td><b>' + MH.nguoi[k].ten + '</b><div class="mh-nho mh-phu">' + MH.nguoi[k].ma + '</div></td>' + lich[k].map(function (v, i) { return '<td' + (i === 4 ? ' class="nay"' : '') + '>' + o(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</table><div class="mh-nho mh-phu" style="margin-top:6px">Ca sáng 06:00–14:00 · ca chiều 14:00–22:00 · kéo thả để đổi ca, giao đoạn</div>', 1) +
        MH.the('Đang trong ca', [['An', 'Trong ca · đoạn A, B', '10:42:05 · ±15 m · cách bốt 11 m', 'Pin 64%'], ['Bình', 'Trong ca · đoạn C, D', '10:42:11 · ±8 m · đoạn C', 'Pin 41%'], ['Cường', 'Ca chiều, chưa vào ca', 'Bắt đầu 14:00', '']].map(function (r, i) {
          return '<div class="mh-nv"><span class="mh-tt-cham ' + (i < 2 ? 'on' : '') + '"></span><div><b>' + MH.nguoi[r[0]].ten + '</b><div class="mh-nho">' + r[1] + '</div><div class="mh-nho mh-phu">' + r[2] + '</div></div><span class="mh-nho mh-phu">' + r[3] + '</span></div>';
        }).join(''), 2) + '</div>' +
        '<div class="mh-luoi-qt c21">' + MH.the('Lịch sử vị trí · Nguyễn Văn An · ca sáng 18/12', '<div class="mh-vet">' + MH.soDo({ tu: tu, den: den, dai: dai, chon: '' }) +
          '<svg class="mh-vet-phu" viewBox="0 0 ' + dai + ' 150" aria-hidden="true"><polyline points="' + vet.map(function (p) { return X(p[0]) + ',' + p[1]; }).join(' ') + '" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="6 3" stroke-linejoin="round"/>' +
          vet.map(function (p, i) { return '<circle cx="' + X(p[0]) + '" cy="' + p[1] + '" r="' + (i === vet.length - 1 ? 6 : 3) + '" fill="#2563eb" stroke="#fff"/>'; }).join('') + '</svg></div>' +
          '<div class="mh-tua"><span>06:00</span><div class="mh-thanh-tua"><i style="width:59%"></i><b style="left:59%"></b></div><span>14:00</span><span class="mh-nut mh-nut-vien-nho">▶ Phát lại ×60</span></div>', 3) +
        MH.the('Chỉ số ca sáng tới 10:42', '<dl class="mh-dl mh-dl-rong"><dt>Lượt đã ghi</dt><dd>An 38 · Bình 33</dd><dt>Đã thu</dt><dd>' + MH.tien(2050000) + ' · ' + MH.tien(1750000) + '</dd><dt>Thời gian từ đỏ tới thu (TB)</dt><dd>3,4 phút · 2,8 phút</dd>' +
          '<dt>Cảnh báo nhận</dt><dd>2 · 1</dd><dt>Mất định vị</dt><dd>0 · 6 phút (đã kết luận)</dd></dl><div class="mh-nho mh-phu">Số liệu để giám sát xem xét; hệ thống không tự đánh giá nhân viên.</div>', 4) + '</div>');
    }
  });

  // ---------- 6. Cảnh báo & xử lý ----------
  MH.manQT.push({
    id: 'canh-bao', thuTu: 6, menu: 'Cảnh báo & xử lý', ic: 'canh', ten: 'Cảnh báo & xử lý', ban: 'PoC',
    ai: 'Giám sát, điều hành', deLam: 'Xem từng cảnh báo với đủ bằng chứng (dòng thời gian, vị trí, ảnh) và ghi kết luận. Hệ thống gợi ý; công ty kết luận.',
    chuThich: ['Danh sách cảnh báo: mức, loại, trạng thái (đang mở / đã leo thang / đã kết luận).', 'Bằng chứng tự gom: dòng thời gian của lượt và các lần nhắc.',
      'Vị trí xe và nhân viên tại thời điểm cảnh báo, có vòng sai số. Định vị sai số 5–20 m nên chỉ là tín hiệu gợi ý.', 'Giám sát ghi kết luận và cách xử lý; mọi kết luận được lưu vết, không xoá được.'],
    ve: function () {
      var c = MH.canhBao[0];
      return MH.trinhDuyet(this,
        '<div class="mh-luoi-qt c12">' + MH.the('', '<div class="mh-tab-nho"><span class="dang">Đang mở 2</span><span>Đã kết luận 2</span><span>Tất cả 4</span></div>' + MH.canhBao.map(function (x, i) {
          return '<div class="mh-cb mh-cb' + x.muc + (x.mo ? '' : ' xong') + (i === 0 ? ' chon' : '') + '"><div class="mh-hang"><b>' + x.ma + ' · ' + x.loai + '</b><span class="mh-chip ' + (x.mo ? (x.muc === 2 ? 'mh-do' : 'mh-vang') : 'mh-xam') + '" style="margin-left:auto">' +
            (x.mo ? (x.muc === 2 ? 'Đã leo thang' : 'Mức 1') : 'Đã kết luận') + '</span></div><div class="mh-nho">' + x.gio + ' · ' + x.bs + ' · ' + MH.nguoi[x.nv].ten + '</div><div class="mh-nho mh-phu">' + (x.kl ? 'Kết luận: ' + x.kl : x.ndung) + '</div></div>';
        }).join(''), 1) +
        '<div>' + MH.the(c.ma + ' · ' + c.bs + ' · ' + c.loai + ' <span class="mh-chip mh-do">Mức 2 · đã leo thang</span>', '<div class="mh-hai">' +
          '<div class="mh-r">' + n(2) + '<div class="mh-tl">' + [['10:18', 'Nguyễn Văn An ghi nhận xe vào, Đoạn A, có ảnh'], ['10:33', 'Hết 15 phút miễn phí, xe chuyển đỏ'], ['10:38', 'Cảnh báo mức 1 gửi An: xe đỏ 5 phút, cách xe ~76 m'],
            ['10:40', 'An đọc thông báo, chưa di chuyển về phía xe'], ['10:41', 'Leo thang mức 2: báo giám sát Phạm Minh Đức']].map(function (t) { return '<div><span>' + t[0] + '</span>' + t[1] + '</div>'; }).join('') + '</div></div>' +
          '<div class="mh-r mh-sodo-nho">' + n(3) + MH.soDo({ tu: -4, den: 108, dai: 420, nv: ['An'], chon: c.bs }) + '<div class="mh-nho mh-phu">Khoảng cách ước tính 76 m · sai số ±15 m · ngưỡng 25 m</div></div></div>', 0) +
          MH.the('Kết luận của giám sát', '<div class="mh-hop mh-hop-xam mh-nho">Hệ thống gợi ý: nhân viên có thể chưa tới xe sau 8 phút xe đỏ. Đây là tín hiệu để xem xét, không phải kết luận.</div>' +
            '<div class="mh-luoi2"><div><div class="mh-nhan-o">Kết luận</div><div class="mh-o">Chọn kết luận… ▾</div></div><div><div class="mh-nhan-o">Xử lý</div><div class="mh-o">Nhắc nhở / Không vi phạm / Lập biên bản ▾</div></div></div>' +
            '<div class="mh-nhan-o">Ghi chú</div><div class="mh-o mh-o-cao">10:42 đã gọi An: đang hướng dẫn tài xế lùi xe ở đoạn B, sẽ ra thu ngay…</div>' +
            '<span class="mh-nut mh-nut-chinh-nho">Lưu kết luận</span> <span class="mh-nut mh-nut-vien-nho">Nhắc lại nhân viên</span> <span class="mh-nho mh-phu">Kết luận lưu vết: người ghi, thời điểm, không xoá được.</span>', 4) + '</div></div>');
    }
  });
})();
