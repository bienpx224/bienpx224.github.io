/* Tab "Màn hình dự kiến" — ứng dụng nhân viên thu, phần 2:
   Chi tiết lượt & thu tiền (so sánh hai chế độ vận hành), Mã QR thanh toán, Thông báo & cảnh báo, Kết ca & nộp tiền. */
(function () {
  var MH = window.MH = window.MH || {};
  MH.manApp = MH.manApp || [];
  var n = function (k) { return MH.n(k); };

  // ---------- 5. Chi tiết lượt & thu tiền ----------
  MH.manApp.push({
    id: 'thu-tien', thuTu: 5, ten: 'Chi tiết lượt & thu tiền', ban: 'PoC', banGhiChu: 'Ghi nhận VETC: Bản 1',
    ai: 'Nhân viên thu, tại xe', deLam: 'Thu đúng số tiền theo biểu giá bằng QR, tiền mặt hoặc VETC. Chế độ vận hành của bãi quyết định nút thu nào được bấm.',
    bienThe: [['do', 'Xe cần thu'], ['xanh-dqd', 'Xe miễn phí · Đúng quy định'], ['xanh-tt', 'Xe miễn phí · Theo thực tế bãi'],
      ['ngoai-dqd', 'Ngoài vạch · Đúng quy định'], ['ngoai-tt', 'Ngoài vạch · Theo thực tế bãi']],
    chuThich: ['Biển số, màu trạng thái và ảnh chụp lúc ghi nhận.',
      'Chế độ vận hành đang áp dụng cho bãi. Công ty đổi được ngay trong cấu hình, mọi lần đổi đều vào nhật ký.',
      'Số tiền do hệ thống tính theo biểu giá. Đúng quy định: nút thu khoá với xe đang miễn phí và xe ngoài vạch, ghi rõ lý do khoá. Theo thực tế bãi: được thu trước / thu ngoài vạch, bắt buộc chọn lý do, không vượt biểu giá.',
      'Ba hình thức: QR (tự xác nhận khi ngân hàng báo), tiền mặt (ghi ngay, nộp cuối ca), VETC (ghi tay, đối soát theo kỳ 10 ngày).',
      'Xác nhận xe ra để đóng lượt; còn nợ thì app hỏi lại và ghi thất thu. Lượt ghi nhầm hoặc trùng: sửa biển số, hoặc gửi giám sát duyệt huỷ.',
      'Dòng thời gian của lượt: ai làm gì, lúc nào.'],
    ve: function (bt) {
      bt = bt || 'do';
      var x = MH.timXe(bt.indexOf('ngoai') === 0 ? '30K-742.15' : bt.indexOf('xanh') === 0 ? '30G-456.78' : '30K-019.66');
      var cd = bt === 'do' ? MH.bai.cheDo : /dqd$/.test(bt) ? 'Đúng quy định' : 'Theo thực tế bãi';
      var khoa = cd === 'Đúng quy định' && x.mau !== 'do', mau = x.mau === 'tim' ? 'tim' : x.mau, o = '';
      if (x.mau === 'do') o = '<div class="mh-hop mh-hop-do mh-r">' + n(3) + '<div class="mh-nho">Phải thu</div><div class="mh-so-lon">' + MH.tien(x.no) +
        '</div><div class="mh-nho">1 giờ theo biểu giá · thu bây giờ có hiệu lực tới ' + MH.gio(x.vao + 60) + '</div></div>';
      else if (khoa) o = '<div class="mh-hop mh-hop-vang mh-r mh-hang">' + n(3) + MH.ic('khoa', 22) + '<div><b>Chưa được thu</b><div class="mh-nho">' +
        (x.mau === 'xanh' ? 'Chế độ Đúng quy định: chỉ thu sau 15 phút miễn phí. Còn ' + x.conMienPhi + ' phút, tự mở lúc ' + MH.gio(x.vao + 15) + '.'
          : 'Chế độ Đúng quy định: xe đỗ ngoài vạch không thuộc điểm đỗ, không thu tiền.') + '</div></div></div>';
      else o = '<div class="mh-hop mh-hop-cam mh-r">' + n(3) + '<div class="mh-nho">' + (x.mau === 'xanh' ? 'Thu trước · tối đa 1 giờ theo biểu giá' : 'Thu xe ngoài vạch theo thoả thuận · tối đa theo biểu giá') +
        '</div><div class="mh-so-lon">50.000 đ</div><div class="mh-nhan-o">Lý do (bắt buộc)</div><div class="mh-o">' +
        (x.mau === 'xanh' ? 'Tài xế đồng ý trả trước' : 'Tài xế đồng ý trả phí, đỗ ngoài vạch') + '<span>▾</span></div><div class="mh-nho mh-phu">Khoản thu gắn nhãn "' +
        (x.mau === 'xanh' ? 'Thu trước' : 'Ngoài vạch') + '" trong báo cáo.' + (x.mau === 'xanh' ? ' Xe rời đi trong 15 phút ⇒ gắn cờ cần hoàn.' : '') + '</div></div>';
      var tl = x.mau === 'do' ? [['10:18', 'Nguyễn Văn An ghi nhận xe vào, có ảnh'], ['10:33', 'Hết 15 phút miễn phí, xe chuyển đỏ'], ['10:38', 'Cảnh báo mức 1 gửi nhân viên'], ['10:41', 'Leo thang: báo giám sát']]
        : [[MH.gio(x.vao), 'Nguyễn Văn An ghi nhận xe vào' + (x.mau === 'tim' ? ' (ngoài vạch)' : '') + ', có ảnh']];
      return MH.dienThoai('10:42', MH.dtDau('Chi tiết lượt', 'Mã lượt BM-1812-' + (4100 + x.id)) +
        '<div class="mh-dt-than">' +
        '<div class="mh-the mh-r mh-hang">' + n(1) + '<span class="mh-anh-xe">' + MH.ic('xe', 26) + '</span><div><div class="mh-bs-lon">' + x.bs + '</div>' +
        MH.chipMau(mau, x.mau === 'xanh' ? 'Miễn phí · còn ' + x.conMienPhi + ' phút' : x.mau === 'do' ? 'Cần thu · đỏ ' + (MH.BAY_GIO - x.doTu) + ' phút' : 'Ngoài vạch') + '</div></div>' +
        '<div class="mh-r mh-hang mh-cd">' + n(2) + '<span class="mh-nho">Chế độ của bãi:</span>' + MH.cheDoChip(cd) + '</div>' +
        '<dl class="mh-dl"><dt>Vị trí</dt><dd>' + (x.doan ? 'Đoạn ' + x.doan : 'Ngoài vạch, giữa đoạn B và C') + '</dd><dt>Giờ vào</dt><dd>' + MH.gio(x.vao) + '</dd><dt>Đã đỗ</dt><dd>' + x.phut + ' phút</dd><dt>Đã thu</dt><dd>' + MH.tien(x.thu) + '</dd></dl>' +
        o +
        '<div class="mh-r mh-ba-nut' + (khoa ? ' khoa' : '') + '">' + n(4) + '<span class="mh-nut-lon mh-nut-chinh">' + (khoa ? MH.ic('khoa', 16) + ' ' : '') + 'Thu QR</span><span class="mh-nut-lon mh-nut-xanhdam">Tiền mặt</span><span class="mh-nut-lon mh-nut-xam">VETC</span></div>' +
        '<div class="mh-r">' + n(5) + '<span class="mh-nut-lon mh-nut-vien">Xác nhận xe ra</span><div class="mh-nho mh-cxanhduong" style="text-align:center;margin-top:6px">✎ Sửa biển số · Huỷ lượt ghi nhầm (giám sát duyệt)</div></div>' +
        '<div class="mh-r mh-tl">' + n(6) + tl.map(function (t) { return '<div><span>' + t[0] + '</span>' + t[1] + '</div>'; }).join('') + '</div>' +
        '</div>');
    }
  });

  // ---------- 6. Mã QR thanh toán ----------
  MH.manApp.push({
    id: 'ma-qr', thuTu: 6, ten: 'Mã QR thanh toán', ban: 'PoC', banGhiChu: 'Biên nhận điện tử: Bản 1',
    ai: 'Nhân viên thu đưa màn hình cho tài xế quét', deLam: 'Tài xế quét bằng app ngân hàng bất kỳ; số tiền và nội dung điền sẵn. Ngân hàng báo về là hệ thống tự xác nhận, nhân viên không phải bấm gì.',
    bienThe: [['cho', 'Đang chờ ngân hàng báo'], ['da-nhan', 'Đã nhận tiền']],
    chuThich: ['Biển số và số tiền đúng theo biểu giá.', 'QR động: mỗi lượt một mã, chứa sẵn số tiền và mã nội dung để khớp tự động.',
      'Tiền về tài khoản đứng tên công ty, không qua tài khoản cá nhân.', 'Trạng thái tự đổi khi ngân hàng báo (thường dưới 10 giây); xe chuyển vàng trên mọi màn hình.',
      'Đổi hình thức nếu tài xế không chuyển khoản được.'],
    ve: function (bt) {
      var x = MH.timXe('30K-019.66'), xong = bt === 'da-nhan';
      return MH.dienThoai(xong ? '10:43' : '10:42', MH.dtDau('Thu bằng QR', x.bs + ' · Đoạn A') +
        '<div class="mh-dt-than mh-giua">' +
        '<div class="mh-r">' + n(1) + '<div class="mh-nho mh-phu">Số tiền</div><div class="mh-so-lon">' + MH.tien(x.no) + '</div></div>' +
        '<div class="mh-qr-khung mh-r">' + n(2) + MH.qr(7341, 200) + (xong ? '<div class="mh-qr-xong">' + MH.ic('tick', 54) + '</div>' : '') + '</div>' +
        '<div class="mh-nho">Nội dung: <b>DX7K2Q9M</b> (tự điền khi quét)</div>' +
        '<div class="mh-r mh-nho mh-phu" style="margin:4px 0 10px">' + n(3) + 'Nhận tiền: Công ty khai thác điểm đỗ · tài khoản bãi mẫu</div>' +
        (xong ? '<div class="mh-hop mh-hop-xanh mh-r">' + n(4) + '<b>Đã nhận 50.000 đ · 10:43:12</b><div class="mh-nho">Ngân hàng báo sau 8 giây. Xe chuyển vàng, đã thu tới 11:18.</div></div>' +
          '<div class="mh-r">' + n(5) + '<span class="mh-nut-lon mh-nut-vien">Gửi biên nhận cho tài xế</span></div><span class="mh-nut-lon mh-nut-chinh">Xong</span>'
          : '<div class="mh-hop mh-hop-xam mh-r mh-hang">' + n(4) + '<span class="mh-xoay"></span><div><b>Đang chờ ngân hàng báo…</b><div class="mh-nho">Đã hiện mã 00:12 · tự cập nhật</div></div></div>' +
          '<div class="mh-r">' + n(5) + '<span class="mh-nut-lon mh-nut-vien">Đổi sang tiền mặt / VETC</span></div>') +
        '</div>');
    }
  });

  // ---------- 7. Thông báo & cảnh báo ----------
  MH.manApp.push({
    id: 'thong-bao', thuTu: 7, ten: 'Thông báo & cảnh báo', ban: 'PoC', ai: 'Nhân viên thu',
    deLam: 'Nhận nhắc việc đúng lúc: xe đỏ quá lâu, xe cần thu bù, tiền QR đã về. Cảnh báo không xử lý sẽ tự báo lên giám sát.',
    chuThich: ['Thông báo đẩy hiện cả khi đang khoá màn hình; chạm là mở thẳng xe.', 'Leo thang: quá thời gian chưa xử lý thì báo giám sát, nhân viên thấy rõ đã leo thang.',
      'Nhắc thu bù khi xe đã trả sang giờ mới.', 'Xác nhận tiền QR đã về.', 'Thông báo khi công ty đổi chế độ vận hành của bãi.',
      'Định vị có sai số 5–20 m nên cảnh báo chỉ là gợi ý; giám sát và công ty xem xét, kết luận.'],
    ve: function () {
      var dong = function (k, mau, gio, tieu, phu) { return '<div class="mh-tb mh-r">' + (k ? n(k) : '') + '<span class="mh-dai mh-n' + mau + '"></span><div><b>' + tieu + '</b><div class="mh-nho mh-phu">' + phu + '</div></div><span class="mh-nho mh-phu">' + gio + '</span></div>'; };
      return MH.dienThoai('10:42', MH.dtDau('Thông báo', '3 chưa đọc') +
        '<div class="mh-day mh-r">' + n(1) + '<b>⚠ Xe 30K-019.66 đỏ 5 phút</b><div class="mh-nho">Đoạn A · bạn cách xe khoảng 76 m. Chạm để mở xe.</div></div>' +
        '<div class="mh-dt-than">' +
        dong(2, 'do', '10:41', 'Đã báo giám sát · mức 2', '30K-019.66 chưa được thu sau 3 phút nhắc. Giám sát Phạm Minh Đức đã nhận.') +
        dong(3, 'do', '10:38', 'Thu bù 30A-123.45', 'Sang giờ thứ 3, cần thu thêm 50.000 đ') +
        dong(0, 'do', '10:38', 'Xe 30K-019.66 đỏ 5 phút', 'Cảnh báo mức 1 · Đoạn A') +
        dong(4, 'vang', '10:36', 'Đã nhận 50.000 đ qua QR', '88A-210.54') +
        dong(0, 'vang', '10:19', 'Đã nhận 50.000 đ qua QR', '29A-882.10') +
        dong(0, 'xam', '09:52', 'Ghi thất thu 50.000 đ', '30E-301.44 ra khi chưa thu · giám sát đã kết luận') +
        dong(5, 'cam', '05:55', 'Bãi chạy chế độ Đúng quy định', 'Chỉ thu xe trong vạch, sau 15 phút miễn phí') +
        '<div class="mh-hop mh-hop-xam mh-r mh-nho">' + n(6) + 'Cảnh báo dựa trên định vị điện thoại (sai số 5–20 m), chỉ là gợi ý. Giám sát xem bằng chứng và công ty là người kết luận.</div>' +
        '</div>' + MH.dtDuoi('tb'));
    }
  });

  // ---------- 8. Kết ca & nộp tiền ----------
  MH.manApp.push({
    id: 'ket-ca', thuTu: 8, ten: 'Kết ca & nộp tiền', ban: 'Bản 1', ai: 'Nhân viên thu và giám sát, cuối ca',
    deLam: 'Chốt ca rõ ràng: thu được bao nhiêu theo từng hình thức, tiền mặt phải nộp, chênh lệch nếu có, xe chuyển sang ca sau.',
    chuThich: ['Tổng lượt, khoản thu, xe còn đỗ được bàn giao cho người ca sau.', 'Theo hình thức: QR đã về tài khoản; VETC đối soát theo kỳ 10 ngày.',
      'Theo loại thu: trong vạch / thu trước / ngoài vạch — báo cáo luôn có đủ ba cột.', 'Tiền mặt phải nộp = tiền mặt thu + tiền lẻ đầu ca. Lệch thì bắt buộc ghi lý do.',
      'Thất thu trong ca, kèm kết luận của giám sát.', 'Giám sát xác nhận số tiền thực nhận; ca được khoá, không sửa được.'],
    ve: function () {
      var hang = function (a, b, c) { return '<tr><td>' + a + '</td><td>' + b + '</td><td>' + c + '</td></tr>'; };
      return MH.dienThoai('13:58', MH.dtDau('Kết ca', 'Ca sáng ' + MH.ngay + ' · Nguyễn Văn An') +
        '<div class="mh-dt-than">' +
        '<div class="mh-ba-o mh-r">' + n(1) + '<div><b>64</b><span>lượt đã ghi</span></div><div><b>73</b><span>khoản thu</span></div><div><b>9</b><span>xe bàn giao cho Lê Văn Cường</span></div></div>' +
        '<div class="mh-r">' + n(2) + '<table class="mh-bang-dt"><tr><th>Hình thức</th><th>Khoản</th><th>Số tiền</th></tr>' + hang('QR (đã về)', 44, '2.200.000') + hang('Tiền mặt', 25, '1.250.000') + hang('VETC', 4, '200.000') +
        '<tr class="tong"><td>Tổng</td><td>73</td><td>3.650.000 đ</td></tr></table></div>' +
        '<div class="mh-r mh-loai3">' + n(3) + '<span>Trong vạch<b>3.650.000</b></span><span>Thu trước<b>0</b></span><span>Ngoài vạch<b>0</b></span></div>' +
        '<div class="mh-the mh-r">' + n(4) + '<dl class="mh-dl"><dt>Tiền mặt thu</dt><dd>1.250.000 đ</dd><dt>+ Tiền lẻ đầu ca</dt><dd>500.000 đ</dd><dt>Phải nộp</dt><dd>1.750.000 đ</dd><dt>Thực đếm</dt><dd>1.740.000 đ</dd>' +
        '<dt>Chênh lệch</dt><dd class="mh-cdo">−10.000 đ</dd></dl><div class="mh-o">Lý do: trả thừa tiền thối cho tài xế <span>▾</span></div></div>' +
        '<div class="mh-hop mh-hop-xam mh-r mh-nho">' + n(5) + 'Thất thu: 1 lượt · 50.000 đ (30E-301.44) · giám sát đã kết luận</div>' +
        '<div class="mh-r">' + n(6) + '<span class="mh-nut-lon mh-nut-chinh">Nộp tiền & kết ca</span><div class="mh-nho mh-phu" style="text-align:center">Giám sát Phạm Minh Đức xác nhận trên máy của mình</div></div>' +
        '</div>');
    }
  });
})();
