/* Tab "Màn hình dự kiến" — hệ thống quản trị (web), phần 4: Camera AI (Bản 2), Tài khoản & phân quyền. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manQT = MH.manQT || [];
  var n = function (k) { return MH.n(k); };

  /** Khung hình camera minh hoạ: lòng đường phối cảnh, vùng vạch, khung nhận diện trong/ngoài vạch. */
  function khungHinh() {
    var hop = function (x, y, w, h, mau, chu) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + mau + '" stroke-width="2.5"/>' +
        '<rect x="' + x + '" y="' + (y - 17) + '" width="' + (chu.length * 6.1 + 8) + '" height="16" fill="' + mau + '"/><text x="' + (x + 4) + '" y="' + (y - 5) + '" font-size="11" fill="#fff">' + chu + '</text>';
    };
    var xe = function (x, y, w, h, mau) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 4 + '" fill="' + mau + '"/><rect x="' + (x + w * .15) + '" y="' + (y + h * .12) + '" width="' + w * .7 + '" height="' + h * .3 + '" rx="3" fill="#cbd5e1" opacity=".7"/>'; };
    return '<svg viewBox="0 0 640 300" width="100%" role="img" aria-label="Khung hình camera C1 có khung nhận diện xe (minh hoạ)">' +
      '<defs><linearGradient id="mh-gd-cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbd5e1"/><stop offset=".35" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient></defs>' +
      '<rect width="640" height="300" fill="url(#mh-gd-cam)"/><path d="M250 70 L390 70 L640 300 L0 300 Z" fill="#52525b"/><path d="M372 70 L430 70 L640 230 L640 300 L560 300 Z" fill="#a8a29e"/>' +
      '<path d="M352 70 L372 70 L560 300 L470 300 Z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-width="2" stroke-dasharray="8 5"/><path d="M342 112 L362 112 M372 158 L404 158" stroke="#fde68a" stroke-width="3" opacity=".7"/>' +
      '<text x="12" y="20" font-size="12" fill="#111827" font-weight="700">C1 · Đoạn A · 10:42:31</text>' +
      xe(452, 200, 96, 62, '#1f2937') + xe(392, 128, 58, 38, '#e5e7eb') + xe(362, 92, 34, 23, '#7f1d1d') + xe(300, 150, 60, 40, '#0f172a') +
      hop(446, 194, 108, 74, '#16a34a', 'Ô tô · trong vạch') + hop(388, 124, 66, 46, '#16a34a', 'Ô tô · trong vạch') + hop(359, 89, 40, 29, '#d97706', 'chưa chắc') +
      hop(294, 144, 72, 52, '#7c3aed', 'Ô tô · ngoài vạch') + '</svg>';
  }

  // ---------- 10. Camera AI (Bản 2) ----------
  MH.manQT.push({
    id: 'camera', thuTu: 10, menu: 'Camera AI', ic: 'cam', ten: 'Camera AI', ban: 'Bản 2',
    ai: 'Giám sát, điều hành', deLam: 'Camera tự thấy xe đứng yên trong vạch, phân biệt trong/ngoài vạch, và chỉ ra xe camera thấy mà nhân viên chưa ghi nhận.',
    chuThich: ['Danh sách camera của bãi, tình trạng kết nối, đoạn vạch mỗi camera nhìn.', 'Khung hình có khung nhận diện: xanh = trong vạch, tím = ngoài vạch, cam = chưa chắc chắn.',
      'Xe camera thấy đứng yên trong vạch nhưng chưa có lượt do nhân viên ghi: gửi nhắc nhân viên hoặc tạo lượt từ ảnh.', 'Cách đối chiếu camera với ghi nhận của nhân viên.'],
    ve: function () {
      var cam = [['C1', 'Đoạn A', 'Trực tuyến', 8], ['C2', 'Đoạn B', 'Trực tuyến', 6], ['C3', 'Đoạn C', 'Trực tuyến', 8], ['C4', 'Đoạn D', 'Mất kết nối 10:31', 0]];
      return MH.trinhDuyet(this,
        '<div class="mh-hop mh-hop-vang mh-nho"><b>Bản 2.</b> Màn này dùng sau khi có kết quả thử nghiệm camera tại bãi; số liệu trên màn là minh hoạ.</div>' +
        '<div class="mh-luoi-qt c13">' + MH.the('Camera', cam.map(function (c, i) {
          return '<div class="mh-camera' + (i === 0 ? ' chon' : '') + '"><b>' + c[0] + ' · ' + c[1] + '</b><span class="mh-chip ' + (c[3] ? 'mh-xanh' : 'mh-do') + '">' + c[2] + '</span><div class="mh-nho mh-phu">' + (c[3] ? c[3] + ' xe đang thấy · 5 khung/giây' : 'Đoạn D chuyển về nhân viên ghi tay') + '</div></div>';
        }).join(''), 1) + MH.the('C1 · Đoạn A · khung hình lúc 10:42:31', khungHinh() + '<div class="mh-chu-giai"><span><i class="mh-cham" style="background:#16a34a"></i>Trong vạch</span><span><i class="mh-cham" style="background:#7c3aed"></i>Ngoài vạch</span><span><i class="mh-cham" style="background:#d97706"></i>Chưa chắc chắn (bị che, xa)</span><span>Xe đứng yên 60 giây trong vùng ⇒ tự tạo lượt</span></div>', 2) + '</div>' +
        '<div class="mh-luoi-qt c21">' + MH.the('Camera thấy, nhân viên chưa ghi nhận', '<table class="mh-bang"><tr><th>Ảnh</th><th>Camera</th><th>Vị trí</th><th>Thấy từ</th><th>Biển số đọc được</th><th>Phụ trách</th><th>Xử lý</th></tr>' +
          [['C2', 'Đoạn B · mét ~70', '10:39', '30A-7··.·· (không rõ)', 'An'], ['C3', 'Đoạn C · mét ~131', '10:37', '29H-215.60', 'Bình']].map(function (r) {
            return '<tr><td><span class="mh-anh-nho">' + MH.ic('xe', 14) + '</span></td><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + ' <span class="mh-chip mh-vang">đứng yên ' + (642 - (+r[2].slice(0, 2) * 60 + +r[2].slice(3))) + ' phút</span></td><td>' + r[3] + '</td><td>' + MH.nguoi[r[4]].ten + '</td><td><span class="mh-lien-ket">Nhắc nhân viên</span> · <span class="mh-lien-ket">Tạo lượt từ ảnh</span></td></tr>';
          }).join('') + '</table>', 3) +
        MH.the('Đối chiếu camera ↔ nhân viên', '<div class="mh-nho">Camera thấy xe đứng yên mà chưa có lượt do nhân viên ghi thì đưa vào danh sách bên cạnh. Là tín hiệu để giám sát xem xét, không tự kết luận.</div>', 4) + '</div>');
    }
  });

  // ---------- 11. Tài khoản & phân quyền ----------
  MH.manQT.push({
    id: 'phan-quyen', thuTu: 11, menu: 'Tài khoản & quyền', ic: 'nguoi', ten: 'Tài khoản & phân quyền', nguoi: 'quanTri', ban: 'PoC', banGhiChu: 'Phân quyền theo nhiều bãi: Bản 1',
    ai: 'Quản trị', deLam: 'Cấp tài khoản cho từng người, gán một vai trò và các bãi được phép. Mỗi vai trò chỉ thấy và làm đúng phần việc của mình.',
    chuThich: ['Danh sách tài khoản: vai trò, bãi được phép, lần đăng nhập gần nhất.', 'Bốn vai trò chuẩn và quyền của từng vai trò.', 'Nguyên tắc chung áp dụng cho mọi vai trò.'],
    ve: function () {
      var u = [['Vũ Quốc Huy', 'huy.vq', 'Quản trị', 'Tất cả bãi', '18/12 05:52'], ['Phạm Minh Đức', 'duc.pm', 'Giám sát', 'Bãi mẫu, Bãi số 2', '18/12 10:41'], ['Đỗ Thu Hằng', 'hang.dt', 'Kế toán', 'Tất cả bãi', '18/12 08:15'],
        ['Nguyễn Văn An', 'an.nv', 'Nhân viên thu', 'Bãi mẫu', '18/12 05:58'], ['Trần Thị Bình', 'binh.tt', 'Nhân viên thu', 'Bãi mẫu', '18/12 05:56'], ['Lê Văn Cường', 'cuong.lv', 'Nhân viên thu', 'Bãi mẫu', '17/12 21:58']];
      var q = [['Ghi xe, thu tiền trên app', 0, 0, 0, 1], ['Xem sơ đồ, tổng quan, lượt đỗ', 1, 1, 1, 0], ['Xử lý cảnh báo, ghi kết luận', 1, 1, 0, 0], ['Xếp ca, xác nhận tiền mặt cuối ca', 1, 1, 0, 0],
        ['Đối soát QR, tiền mặt, VETC', 1, 0, 1, 0], ['Xem và xuất báo cáo', 1, 1, 1, 0], ['Cấu hình bãi, biểu giá, chế độ vận hành', 1, 0, 0, 0], ['Quản lý tài khoản', 1, 0, 0, 0]];
      return MH.trinhDuyet(this,
        '<div class="mh-luoi-qt c11">' + MH.the('Tài khoản (6) <span class="mh-nut mh-nut-chinh-nho" style="float:right">+ Thêm tài khoản</span>', '<table class="mh-bang"><tr><th>Họ tên</th><th>Tài khoản</th><th>Vai trò</th><th>Bãi được phép</th><th>Đăng nhập gần nhất</th></tr>' +
          u.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td><span class="mh-chip mh-xanhduong">' + r[2] + '</span></td><td>' + r[3] + '</td><td>' + r[4] + '</td></tr>'; }).join('') + '</table>', 1) +
        MH.the('Quyền theo vai trò', '<table class="mh-bang mh-ma-tran"><tr><th>Quyền</th><th>Quản trị</th><th>Giám sát</th><th>Kế toán</th><th>Nhân viên thu</th></tr>' +
          q.map(function (r) { return '<tr><td>' + r[0] + '</td>' + r.slice(1).map(function (v) { return '<td>' + (v ? '<span class="co">✓</span>' : '<span class="khong">—</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>', 2) + '</div>' +
        MH.the('Nguyên tắc', '<ul class="mh-ds-nt"><li>Mỗi người một tài khoản, một vai trò; nhân viên thu chỉ dùng app trên điện thoại công ty.</li><li>Khoản thu đã ghi không sửa, không xoá; chỉ huỷ khi có lý do và người duyệt, vẫn hiện trong báo cáo.</li>' +
          '<li>Mọi thao tác đổi cấu hình, kết luận cảnh báo, xác nhận tiền đều ghi nhật ký: ai, lúc nào, nội dung.</li></ul>', 3));
    }
  });
})();
