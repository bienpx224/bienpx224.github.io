/* Tab "Màn hình dự kiến" — dữ liệu mẫu tĩnh, dùng chung cho mọi màn (không phụ thuộc mô phỏng).
   Thời điểm chụp: 18/12/2026 10:42, bãi mẫu, ca sáng 06:00–14:00.
   Mọi con số tổng (doanh thu, theo hình thức, theo loại thu, theo nhân viên) được giữ khớp nhau. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manApp = MH.manApp || []; MH.manQT = MH.manQT || [];

  // ---------- Hàm định dạng dùng chung ----------
  MH.tien = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ'; };
  MH.so = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  MH.gio = function (m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); };
  function hm(s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  /** Huy hiệu số chú thích đặt trên mockup; phần tử cha cần class mh-r. */
  MH.n = function (k) { return '<b class="mh-so" data-n="' + k + '" aria-hidden="true">' + k + '</b>'; };
  /** Chip trạng thái màu xe. */
  MH.chipMau = function (mau, chu) { return '<span class="mh-chip mh-' + mau + '">' + chu + '</span>'; };
  MH.TEN_MAU = { xanh: 'Miễn phí', do: 'Cần thu', vang: 'Đã thu', tim: 'Ngoài vạch' };
  MH.TEN_LOAI = { '': 'Trong vạch', truoc: 'Thu trước', ngoai: 'Ngoài vạch' };
  MH.TEN_HT = { QR: 'QR', TM: 'Tiền mặt', VETC: 'VETC', '': '—' };

  // ---------- Bãi, đoạn vạch, người dùng ----------
  MH.BAY_GIO = hm('10:42');
  MH.ngay = '18/12/2026';
  MH.bai = { ten: 'Bãi mẫu', dai: 220, sucChua: 40, bot: 103, cheDo: 'Đúng quy định' };
  MH.doan = [
    { id: 'A', tu: 0, den: 40, cho: 9, nv: 'An' }, { id: 'B', tu: 52, den: 97, cho: 10, nv: 'An' },
    { id: 'C', tu: 110, den: 160, cho: 11, nv: 'Bình' }, { id: 'D', tu: 172, den: 217, cho: 10, nv: 'Bình' }
  ];
  MH.nguoi = {
    An: { ten: 'Nguyễn Văn An', vai: 'Nhân viên thu', ma: 'NV-014', doan: 'A, B', ca: 'Ca sáng 06:00–14:00', vt: 92, saiSo: 15 },
    'Bình': { ten: 'Trần Thị Bình', vai: 'Nhân viên thu', ma: 'NV-021', doan: 'C, D', ca: 'Ca sáng 06:00–14:00', vt: 150, saiSo: 8 },
    'Cường': { ten: 'Lê Văn Cường', vai: 'Nhân viên thu', ma: 'NV-027', doan: 'A–D', ca: 'Ca chiều 14:00–22:00' },
    giamSat: { ten: 'Phạm Minh Đức', vai: 'Giám sát' },
    keToan: { ten: 'Đỗ Thu Hằng', vai: 'Kế toán' },
    quanTri: { ten: 'Vũ Quốc Huy', vai: 'Quản trị' }
  };

  // ---------- Xe đang đỗ lúc 10:42: biển số | mét dọc tuyến | giờ vào | đã thu (nghìn) | hình thức | loại thu ----------
  var raw = [
    '30A-123.45|2.5|08:38|100|QR', '30E-774.21|7|09:12|100|TM', '29A-882.10|11.5|10:02|50|QR', '30K-019.66|16|10:18|0',
    '30G-456.78|20.5|10:31|0', '30L-667.30|25|09:48|50|VETC', '88A-210.54|29.5|08:56|100|QR', '30F-990.12|34|10:09|50|QR',
    '30H-318.40|46|10:12|0||ngoai', '51F-302.88|55|10:36|0', '30F-208.39|60|10:35|0', '30E-112.09|64.5|09:40|100|QR',
    '29D-475.63|73.5|10:05|50|TM', '30A-889.27|82.5|07:58|150|QR', '30M-036.48|91.5|09:55|50|QR', '30K-742.15|104|10:27|0||ngoai',
    '30H-551.02|113|10:20|0', '29H-140.77|117.5|10:38|0', '30G-604.33|122|09:20|100|QR', '30A-275.86|126.5|10:11|50|QR',
    '30E-430.19|135.5|09:03|100|TM', '30K-881.50|140|10:00|50|VETC', '15A-662.04|149|09:31|100|QR', '30F-517.92|153.5|10:14|50|QR',
    '30L-203.71|175|09:45|50|QR', '29A-336.18|184|08:40|150|TM', '30G-078.65|193|10:24|50|QR', '30A-944.02|206.5|10:16|50|QR'
  ];
  /** Tính tiền theo biểu giá bãi mẫu: 15 phút đầu miễn phí, sau đó tròn lên theo giờ × 50.000 đ. */
  MH.phaiThu = function (phut) { return phut < 15 ? 0 : Math.ceil(phut / 60) * 50000; };
  MH.xe = raw.map(function (s, i) {
    var p = s.split('|'), x = { id: i, bs: p[0], vt: +p[1], vao: hm(p[2]), thu: +p[3] * 1000, ht: p[4] || '', loai: p[5] || '' };
    var d = MH.doan.filter(function (o) { return x.vt >= o.tu && x.vt <= o.den; })[0];
    x.doan = d ? d.id : null;
    x.nv = x.vt < 106 ? 'An' : 'Bình'; // xe ngoài vạch sát bốt (mét 104) thuộc An
    x.phut = MH.BAY_GIO - x.vao;
    x.phai = d ? MH.phaiThu(x.phut) : 0;
    x.no = Math.max(0, x.phai - x.thu);
    x.mau = !d ? 'tim' : (x.thu > 0 && x.no === 0) ? 'vang' : x.phut < 15 ? 'xanh' : 'do';
    x.conMienPhi = 15 - x.phut;
    x.doTu = x.vao + (x.thu > 0 ? x.thu / 50000 * 60 : 15); // thời điểm chuyển đỏ
    x.thuToi = x.vao + Math.max(1, x.thu / 50000) * 60;
    return x;
  });
  MH.timXe = function (bs) { return MH.xe.filter(function (x) { return x.bs === bs; })[0]; };
  MH.dem = function (dk) { return MH.xe.filter(dk).length; };

  // ---------- Số liệu ngày 18/12 tới 10:42 (khớp nhau) ----------
  MH.ngayNay = {
    luot: 71, dangDo: 28, daRa: 43, doanhThu: 3800000, thatThu: 50000, luotThatThu: 1,
    theoGio: [['06h', 150000], ['07h', 400000], ['08h', 900000], ['09h', 1250000], ['10h', 1100000]],
    theoHT: { QR: 2350000, TM: 1200000, VETC: 250000 },
    theoLoai: { trong: 3800000, truoc: 0, ngoai: 0 },
    soKhoan: { QR: 47, TM: 24, VETC: 5, truoc: 0, ngoai: 0 },
    theoNV: [
      { nv: 'An', luot: 38, tien: 2050000, qr: 1250000, tm: 650000, vetc: 150000, truoc: 0, ngoai: 0, canhBao: 2 },
      { nv: 'Bình', luot: 33, tien: 1750000, qr: 1100000, tm: 550000, vetc: 100000, truoc: 0, ngoai: 0, canhBao: 1 }
    ]
  };

  // ---------- Cảnh báo ----------
  MH.canhBao = [
    { ma: 'CB-0412', gio: '10:38', muc: 2, loai: 'Xe chờ thu quá lâu', bs: '30K-019.66', doan: 'A', nv: 'An', mo: true,
      ndung: 'Xe đỏ 5 phút, nhân viên cách xe khoảng 76 m (sai số ±15 m)', leo: '10:41 đã báo giám sát Phạm Minh Đức' },
    { ma: 'CB-0413', gio: '10:40', muc: 1, loai: 'Xe chờ thu quá lâu', bs: '30H-551.02', doan: 'C', nv: 'Bình', mo: true,
      ndung: 'Xe đỏ 5 phút, nhân viên cách xe khoảng 37 m (sai số ±8 m)', leo: 'Leo thang lúc 10:43 nếu chưa xử lý' },
    { ma: 'CB-0409', gio: '09:52', muc: 2, loai: 'Xe ra khi chưa thu', bs: '30E-301.44', doan: 'B', nv: 'An', mo: false,
      ndung: 'Nhân viên xác nhận xe ra lúc 09:51, còn nợ 50.000 đ ⇒ ghi thất thu',
      kl: 'Tài xế rời đi khi nhân viên đang thu xe khác ở đoạn A. Ghi nhận thất thu, nhắc nhở, không kỷ luật.', klBoi: 'Phạm Minh Đức · 10:15' },
    { ma: 'CB-0405', gio: '08:20', muc: 1, loai: 'Mất tín hiệu định vị', bs: '—', doan: 'C–D', nv: 'Bình', mo: false,
      ndung: 'Không nhận được vị trí 6 phút (08:14–08:20)',
      kl: 'Điện thoại hết pin, đã đổi máy dự phòng lúc 08:21. Không vi phạm.', klBoi: 'Phạm Minh Đức · 08:35' }
  ];

  // ---------- Nhật ký thay đổi cấu hình ----------
  MH.nhatKyCauHinh = [
    ['18/12 05:55', 'Vũ Quốc Huy', 'Phân công ca', 'Thêm Lê Văn Cường vào ca chiều', 'Bổ sung nhân sự'],
    ['16/12 14:10', 'Vũ Quốc Huy', 'Ngưỡng cảnh báo', 'Xe đỏ 7 phút → 5 phút', 'Rút ngắn thời gian phản hồi'],
    ['15/12 09:00', 'Vũ Quốc Huy', 'Tài khoản nhận tiền', 'Cập nhật tài khoản công ty của bãi', 'Đổi ngân hàng'],
    ['12/12 16:30', 'Vũ Quốc Huy', 'Đoạn vạch D', 'Sức chứa 9 → 10 chỗ', 'Kẻ lại vạch, dài thêm 4 m']
  ];
})();
