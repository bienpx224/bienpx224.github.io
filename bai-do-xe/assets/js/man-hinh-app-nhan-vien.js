/* Tab "Màn hình dự kiến" — ứng dụng nhân viên thu (điện thoại Android), phần 1:
   khung điện thoại dùng chung + màn Nhận ca, Danh sách xe, Sơ đồ đoạn phụ trách, Ghi nhận xe vào. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manApp = MH.manApp || [];
  var n = function (k) { return MH.n(k); };

  // ---------- Khung điện thoại dùng chung ----------
  MH.dienThoai = function (gio, html) {
    return '<div class="mh-dt"><div class="mh-dt-man"><div class="mh-dt-tt"><span>' + gio + '</span><span class="mh-dt-loa"></span><span>4G ▮▮▮ 82%</span></div>' + html + '</div></div>';
  };
  MH.dtDau = function (tieuDe, phu, phai) {
    return '<div class="mh-dt-dau"><div><b>' + tieuDe + '</b><div class="mh-nho">' + phu + '</div></div>' + (phai || '') + '</div>';
  };
  MH.dtDuoi = function (dang, soSo) {
    var muc = [['ds', 'Danh sách', 'ds'], ['map', 'Sơ đồ', 'sd'], ['', '', 'ghi'], ['chuong', 'Thông báo', 'tb'], ['nguoi', 'Ca', 'ca']];
    return '<div class="mh-dt-duoi mh-r">' + (soSo ? n(soSo) : '') + muc.map(function (m) {
      if (m[2] === 'ghi') return '<span class="mh-fab">' + MH.ic('cong', 22) + '<i>Ghi xe</i></span>';
      return '<span class="' + (dang === m[2] ? 'dang' : '') + '">' + MH.ic(m[0]) + '<i>' + m[1] + '</i>' + (m[2] === 'tb' ? '<em>3</em>' : '') + '</span>';
    }).join('') + '</div>';
  };
  MH.cheDoChip = function (cd) {
    return '<span class="mh-chip ' + (cd === 'Đúng quy định' ? 'mh-xanhduong' : 'mh-cam') + '">' + cd + '</span>';
  };
  MH.dongXe = function (x, phu, phai) {
    return '<div class="mh-dong-xe"><span class="mau mh-n' + x.mau + (x.mau === 'do' ? ' mh-nhay' : '') + '"></span><div><b>' + x.bs + '</b><div class="mh-nho mh-phu">' + phu + '</div></div><div class="phai">' + phai + '</div></div>';
  };

  // ---------- 1. Đăng nhập & nhận ca ----------
  MH.manApp.push({
    id: 'nhan-ca', thuTu: 1, ten: 'Đăng nhập & nhận ca', ban: 'PoC', ai: 'Nhân viên thu, đầu mỗi ca',
    deLam: 'Bắt đầu ca làm việc đúng bãi, đúng đoạn phụ trách, khi đang có mặt tại bãi. Tiền lẻ đầu ca được ghi để cuối ca đối chiếu.',
    chuThich: ['Tài khoản do công ty cấp; mỗi người một tài khoản, đăng nhập một lần trên điện thoại công ty.',
      'Chọn bãi và đoạn vạch phụ trách. Đoạn đã có người nhận ca hiện tên người đó.',
      'Kiểm tra vị trí: chỉ nhận ca khi điện thoại ở trong phạm vi bãi. Sai số định vị luôn được hiện rõ.',
      'Tiền lẻ đầu ca do giám sát giao; cuối ca trừ ra khi tính tiền mặt phải nộp.',
      'Chế độ vận hành của bãi do công ty đặt, hiện ngay khi nhận ca để nhân viên biết được phép thu thế nào.',
      'Bắt đầu ca: từ lúc này app gửi vị trí 15–30 giây một lần, chỉ trong giờ ca.'],
    ve: function () {
      var an = MH.nguoi.An;
      return MH.dienThoai('05:58', MH.dtDau('Nhận ca', MH.ngay + ' · ' + an.ca) +
        '<div class="mh-dt-than">' +
        '<div class="mh-the mh-r mh-hang">' + n(1) + '<span class="mh-avatar">A</span><div><b>' + an.ten + '</b><div class="mh-nho mh-phu">' + an.ma + ' · ' + an.vai + '</div></div><span class="mh-chip mh-xanh" style="margin-left:auto">Đã đăng nhập</span></div>' +
        '<div class="mh-r">' + n(2) + '<div class="mh-nhan-o">Bãi</div><div class="mh-o">' + MH.bai.ten + '<span>▾</span></div>' +
        '<div class="mh-nhan-o">Đoạn phụ trách</div><div class="mh-chon-doan">' +
        '<span class="chon">✓ Đoạn A · 9 chỗ</span><span class="chon">✓ Đoạn B · 10 chỗ</span><span class="khoa">Đoạn C · Trần Thị Bình</span><span class="khoa">Đoạn D · Trần Thị Bình</span></div></div>' +
        '<div class="mh-hop mh-hop-xanh mh-r mh-hang">' + n(3) + MH.ic('dinhvi', 22) + '<div><b>Bạn đang ở bãi</b><div class="mh-nho">Cách bốt 8 m · sai số định vị ±12 m · 05:58:21</div></div></div>' +
        '<div class="mh-r">' + n(4) + '<div class="mh-nhan-o">Tiền lẻ đầu ca</div><div class="mh-o"><b>500.000 đ</b><span class="mh-nho mh-phu">Giám sát giao: Phạm Minh Đức</span></div></div>' +
        '<div class="mh-hop mh-hop-cam mh-r">' + n(5) + '<div class="mh-nho">Chế độ vận hành của bãi</div>' + MH.cheDoChip(MH.bai.cheDo) +
        '<div class="mh-nho" style="margin-top:4px">Chỉ thu xe đỗ trong vạch, sau 15 phút miễn phí, đúng biểu giá.</div></div>' +
        '<div class="mh-r">' + n(6) + '<div class="mh-nut-lon mh-nut-chinh">Bắt đầu ca 06:00</div></div>' +
        '</div>');
    }
  });

  // ---------- 2. Danh sách xe ----------
  MH.manApp.push({
    id: 'danh-sach', thuTu: 2, ten: 'Danh sách xe', ban: 'PoC', ai: 'Nhân viên thu, suốt ca',
    deLam: 'Biết ngay xe nào cần ra thu trước. Xe đỏ (cần thu) luôn nằm trên cùng, rồi tới xe sắp hết thời gian miễn phí.',
    chuThich: ['Tổng trong ca: số tiền đang chờ thu và số đã thu, tính riêng cho người đang đăng nhập.',
      'Bốn nhóm: Cần thu · Đang miễn phí · Đã thu · Ngoài vạch, có số đếm từng nhóm.',
      'Xe đỏ nhấp nháy, ghi đã đỏ bao lâu và số tiền phải thu. Xe đã đỏ lâu nhất đứng đầu.',
      'Thu bù: xe đã trả nhưng đỗ sang giờ mới, chỉ thu phần chênh.',
      'Xe xanh có đồng hồ đếm ngược thời gian miễn phí còn lại.',
      'Xe đã thu hiện giờ được đỗ tới lúc nào, để biết khi nào cần thu thêm.',
      'Nút Ghi xe luôn ở giữa thanh dưới, một chạm là mở camera.'],
    ve: function () {
      var cua = MH.xe.filter(function (x) { return x.nv === 'An'; });
      var dem = function (m) { return cua.filter(function (x) { return x.mau === m; }).length; };
      var doXe = cua.filter(function (x) { return x.mau === 'do'; }).sort(function (a, b) { return a.doTu - b.doTu; });
      var xanh = cua.filter(function (x) { return x.mau === 'xanh'; }).sort(function (a, b) { return a.conMienPhi - b.conMienPhi; });
      var cho = doXe.reduce(function (t, x) { return t + x.no; }, 0);
      var h = MH.dienThoai('10:42', MH.dtDau('Danh sách xe', 'Đoạn A, B · ' + cua.length + ' xe đang đỗ', MH.cheDoChip(MH.bai.cheDo)) +
        '<div class="mh-dt-than">' +
        '<div class="mh-tong mh-r">' + n(1) + '<div><span class="mh-nho">Đang chờ thu</span><b class="mh-cdo">' + MH.tien(cho) + '</b></div><div><span class="mh-nho">Đã thu trong ca</span><b>' + MH.tien(MH.ngayNay.theoNV[0].tien) + '</b></div></div>' +
        '<div class="mh-tabs-dt mh-r">' + n(2) + '<span class="dang">Cần thu <em class="mh-ndo">' + dem('do') + '</em></span><span>Miễn phí <em>' + dem('xanh') + '</em></span><span>Đã thu <em>' + dem('vang') + '</em></span><span>Ngoài vạch <em>' + dem('tim') + '</em></span></div>' +
        '<div class="mh-nhom">Cần thu ngay</div>' +
        doXe.map(function (x, i) {
          var phu = 'Đoạn ' + x.doan + ' · ' + (x.thu ? 'thu bù giờ thứ ' + (x.phai / 50000) : 'vào ' + MH.gio(x.vao)) + ' · <b class="mh-cdo">đỏ ' + (MH.BAY_GIO - x.doTu) + ' phút</b>';
          return '<div class="mh-r">' + (i === 0 ? n(3) : n(4)) + MH.dongXe(x, phu, '<b>' + MH.tien(x.no) + '</b><span class="mh-nut-nho">Thu ›</span>') + '</div>';
        }).join('') +
        '<div class="mh-nhom">Sắp hết miễn phí</div>' +
        xanh.map(function (x, i) {
          return '<div class="mh-r">' + (i === 0 ? n(5) : '') + MH.dongXe(x, 'Đoạn ' + x.doan + ' · vào ' + MH.gio(x.vao) + '<span class="mh-thanh"><i style="width:' + (x.phut / 15 * 100) + '%"></i></span>',
            '<b class="mh-cxanh">còn ' + ('0' + x.conMienPhi).slice(-2) + ':00</b>') + '</div>';
        }).join('') +
        '<div class="mh-nhom">Vừa thu</div>' +
        ['88A-210.54', '29A-882.10', '30F-990.12'].map(function (bs, i) {
          var x = MH.timXe(bs);
          return '<div class="mh-r">' + (i === 0 ? n(6) : '') + MH.dongXe(x, MH.TEN_HT[x.ht] + ' · đã thu tới ' + MH.gio(x.thuToi) + (x.loai === 'truoc' ? ' <span class="mh-chip mh-cam">Thu trước</span>' : ''), MH.tien(x.thu)) + '</div>';
        }).join('') +
        '</div>' + MH.dtDuoi('ds', 7));
      return h;
    }
  });

  // ---------- 3. Sơ đồ đoạn phụ trách ----------
  MH.manApp.push({
    id: 'so-do', thuTu: 3, ten: 'Sơ đồ đoạn phụ trách', ban: 'PoC', ai: 'Nhân viên thu',
    deLam: 'Nhìn cả đoạn phố mình phụ trách như nhìn từ trên xuống: xe nào đang ở đâu, màu gì, mình đang đứng ở đâu.',
    chuThich: ['Lọc nhanh theo màu xe.', 'Đoạn vạch có số xe / sức chứa. Khoảng gạch chéo vàng là ngoài vạch.',
      'Xe đỏ nhấp nháy: đã quá thời gian miễn phí, chưa thu.', 'Xe viền tím nét đứt: đỗ ngoài vạch, không có khoản phải thu.',
      'Chấm xanh dương là vị trí của bạn; vòng mờ là sai số định vị (ở đây ±15 m).', 'Chạm vào xe để xem nhanh và mở chi tiết lượt.'],
    ve: function () {
      var x = MH.timXe('30K-019.66');
      function cuaAn(mau) { return MH.dem(function (o) { return o.nv === 'An' && (!mau || o.mau === mau); }); }
      return MH.dienThoai('10:42', MH.dtDau('Sơ đồ đoạn A, B', 'Cập nhật 2 giây trước') +
        '<div class="mh-loc-dt mh-r">' + n(1) + '<span class="dang">Tất cả ' + cuaAn() + '</span><span><i class="mh-cham mh-ndo"></i>Cần thu ' + cuaAn('do') + '</span><span><i class="mh-cham mh-nxanh"></i>Miễn phí ' + cuaAn('xanh') + '</span><span><i class="mh-cham mh-ntim"></i>Ngoài vạch ' + cuaAn('tim') + '</span></div>' +
        '<div class="mh-dt-than mh-sodo-dt mh-r">' +
        '<span class="mh-dinh" style="top:98px;left:84px">' + n(2) + '</span><span class="mh-dinh" style="top:96px;left:186px">' + n(3) + '</span>' +
        '<span class="mh-dinh" style="top:226px;left:188px">' + n(4) + '</span><span class="mh-dinh" style="top:446px;left:262px">' + n(5) + '</span>' +
        MH.soDo({ tu: -4, den: 108, dai: 520, doc: true, nv: ['An'], ban: 'An', chon: x.bs }) +
        '<div class="mh-the mh-xem-nhanh mh-r">' + n(6) + '<span class="mh-dai mh-ndo mh-nhay"></span><div><b>' + x.bs + '</b> · Đoạn A<div class="mh-nho mh-phu">Đỏ ' + (MH.BAY_GIO - x.doTu) + ' phút · cách bạn ~76 m</div></div><div class="phai"><b>' + MH.tien(x.no) + '</b><span class="mh-nut-nho">Mở ›</span></div></div>' +
        '</div>' + MH.dtDuoi('sd'));
    }
  });

  // ---------- 4. Ghi nhận xe vào ----------
  MH.manApp.push({
    id: 'ghi-xe', thuTu: 4, ten: 'Ghi nhận xe vào', ban: 'PoC', banGhiChu: 'Gợi ý biển số từ ảnh: Bản 1',
    ai: 'Nhân viên thu, mỗi khi có xe mới đỗ', deLam: 'Ghi xe vào trong vài giây: chụp ảnh, kiểm tra biển số, xác nhận. Thời gian tính tiền bắt đầu từ lúc xác nhận.',
    chuThich: ['Khung chụp: ảnh xe lưu làm bằng chứng của lượt đỗ.', 'Biển số đọc từ ảnh để gợi ý; nhân viên sửa được nếu sai (Bản 1).',
      'Đoạn vạch tự chọn theo vị trí điện thoại; đổi tay được, hoặc chọn "Ngoài vạch".', 'Giờ vào do máy chủ ghi, nhân viên không sửa được.',
      'Xác nhận: xe hiện trên sơ đồ màu xanh, bắt đầu đếm ngược 15 phút miễn phí.'],
    ve: function () {
      return MH.dienThoai('10:31', MH.dtDau('Ghi nhận xe vào', 'Đoạn A, B · ' + MH.ngay) +
        '<div class="mh-dt-than" style="padding:0">' +
        '<div class="mh-khung-chup mh-r">' + n(1) +
        '<svg viewBox="0 0 320 230" width="100%" aria-hidden="true"><defs><linearGradient id="mh-gd-chup" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></linearGradient></defs>' +
        '<rect width="320" height="230" fill="url(#mh-gd-chup)"/><rect y="168" width="320" height="62" fill="#3f3f46"/><path d="M0 172h320" stroke="#fff" stroke-width="3"/>' +
        '<path d="M78 170 L92 104 Q98 88 116 86 L204 86 Q222 88 228 104 L242 170 Z" fill="#1e293b"/><path d="M104 108 L114 94 H206 L216 108 Z" fill="#64748b"/>' +
        '<rect x="70" y="138" width="180" height="40" rx="8" fill="#0f172a"/><rect x="82" y="144" width="26" height="10" rx="3" fill="#fca5a5"/><rect x="212" y="144" width="26" height="10" rx="3" fill="#fca5a5"/>' +
        '<rect x="128" y="146" width="64" height="22" rx="2" fill="#f8fafc"/><text x="160" y="161" font-size="11" font-weight="700" text-anchor="middle" fill="#111">30G-456.78</text>' +
        '<path d="M120 140 h10 M120 140 v10 M200 140 h-10 M200 140 v10 M120 174 h10 M120 174 v-10 M200 174 h-10 M200 174 v-10" stroke="#22c55e" stroke-width="3" fill="none"/>' +
        '<rect x="8" y="8" width="132" height="22" rx="11" fill="rgba(0,0,0,.55)"/><text x="18" y="23" font-size="11" fill="#fff">● Đã chụp 10:31:08</text></svg>' +
        '<span class="mh-chup-lai">Chụp lại</span></div>' +
        '<div style="padding:10px 12px">' +
        '<div class="mh-r">' + n(2) + '<div class="mh-nhan-o">Biển số (gợi ý từ ảnh)</div><div class="mh-o mh-o-lon"><b>30G-456.78</b><span class="mh-nho mh-cxanhduong">Sửa</span></div></div>' +
        '<div class="mh-r">' + n(3) + '<div class="mh-nhan-o">Đoạn vạch (tự chọn theo vị trí, sai số ±12 m)</div><div class="mh-chon-doan"><span class="chon">● Đoạn A</span><span>Đoạn B</span><span class="tim">Ngoài vạch</span></div></div>' +
        '<div class="mh-r mh-luoi2">' + n(4) + '<div><div class="mh-nhan-o">Giờ vào</div><div class="mh-o">10:31:08 <span class="mh-nho mh-phu">máy chủ ghi</span></div></div><div><div class="mh-nhan-o">Loại xe</div><div class="mh-o">Ô tô con ▾</div></div></div>' +
        '<div class="mh-r">' + n(5) + '<div class="mh-nut-lon mh-nut-chinh">Xác nhận xe vào</div></div>' +
        '</div></div>' + MH.dtDuoi('ghi'));
    }
  });
})();
