/* Khung HTML của phần dùng thử, dùng chung cho trang đầy đủ và trang khách. Dựng ngay khi nạp script. */
(function () {
  var el = document.getElementById('demo');
  if (!el) return;
  function cham(mau, them) { return '<span class="cham" style="background:' + mau + (them || '') + '"></span>'; }
  el.innerHTML =
    '<div class="kich-ban" role="group" aria-label="Tình huống dùng thử">' +
      '<button class="nut chinh" id="kb-tu-chay">▶ Tự chạy cả 5 bước</button>' +
      ['Xe vào', 'Quá 15 phút', 'Thu bằng QR', 'Nhân viên không ra thu', 'Đối soát ca'].map(function (t, i) {
        return '<button class="nut" data-kb="' + (i + 1) + '"><b>' + (i + 1) + '</b> ' + t + '</button>';
      }).join('') +
    '</div>' +
    '<div class="phu-de" id="phu-de" role="status">Chọn một bước, hoặc bấm "Tự chạy cả 5 bước". Cũng có thể tự bấm trên điện thoại.</div>' +
    '<div class="dieu-khien">' +
      '<span class="dong-ho" id="dong-ho">07:30</span><button class="nut" id="dk-chay">⏸ Tạm dừng</button>' +
      '<label class="dk-che-do">Chế độ vận hành <select id="dk-che-do"><option value="QUY_DINH">Đúng quy định</option><option value="THUC_TE">Theo thực tế bãi</option></select></label>' +
      '<details class="tuy-chinh"><summary>Tuỳ chỉnh</summary><div>' +
        '<label>Tốc độ <select id="dk-toc-do"><option value="1">×1 (thật)</option><option value="10">×10</option><option value="30" selected>×30</option><option value="60">×60</option></select></label>' +
        '<button class="nut" id="dk-tua">⏩ +5 phút</button>' +
        '<label>Ghi nhận xe <select id="dk-nguon"><option value="BAO_VE">Nhân viên chụp ảnh</option><option value="CAMERA">Camera tự nhận diện (giai đoạn camera)</option></select></label>' +
        '<label>Nhân viên ảo <select id="dk-bao-ve"><option value="CHAM">Chăm chỉ (tự đi thu)</option><option value="LO_LA">Lơ là (ngồi bốt)</option><option value="TAY">Tắt, bạn tự điều khiển</option></select></label>' +
        '<button class="nut" id="dk-xe-trong">+ Xe đỗ trong vạch</button><button class="nut" id="dk-xe-ngoai">+ Xe đỗ ngoài vạch</button>' +
        '<button class="nut" id="dk-dat-lai">↺ Đặt lại</button>' +
      '</div></details>' +
    '</div>' +
    '<div class="demo-luoi">' +
      '<div class="o-sodo"><div class="so-do-khung"><div class="so-do-cuon"><div id="so-do"></div></div><div class="chu-giai">' +
        '<span>' + cham('var(--xanh)') + 'Đang miễn phí</span><span>' + cham('var(--do)') + 'Chờ thu</span><span>' + cham('var(--vang)') + 'Đã thu</span>' +
        '<span>' + cham('#fff', ';border:1.5px dashed #6b7280') + 'Đã đỗ, chưa ghi nhận</span><span>' + cham('#fff', ';border:2px dashed var(--tim)') + 'Ngoài vạch</span>' +
        '<span>' + cham('#2563eb', ';border-radius:50%') + 'Nhân viên thu (vòng tròn: sai số định vị)</span><span>Bấm vào xe để mở trên điện thoại</span>' +
      '</div></div></div>' +
      '<div class="o-dt"><div class="dien-thoai" aria-label="App của nhân viên thu"><div class="man" id="dt-man">' +
        '<div class="thanh-tren" id="dt-tren"></div><div class="thong-bao-day" id="dt-thong-bao" hidden></div>' +
        '<div class="noi-dung" id="dt-noi-dung"></div><div class="lop-phu" id="dt-lop-phu" hidden></div>' +
      '</div></div></div>' +
      '<div class="o-bdh" id="bdh"><div class="kpi" id="bdh-kpi"></div><div class="hai-cot">' +
        '<div class="the" id="o-canh-bao"><h3>Màn hình giám sát: cảnh báo</h3><div class="danh-sach" id="bdh-canh-bao"></div></div>' +
        '<div class="the"><h3>Nhật ký (chỉ ghi thêm)</h3><div class="danh-sach" id="bdh-nhat-ky"></div></div></div>' +
        '<div class="the khoang" id="o-doi-soat"><h3>Đối soát trong ca</h3><div id="bdh-doi-soat"></div></div>' +
      '</div>' +
    '</div>' +
    '<p class="phu nho khoang">Đây là mô phỏng chạy trên trình duyệt, không kết nối máy chủ hay ngân hàng. Biểu giá mẫu: 15 phút đầu miễn phí, sau đó 50.000 đ mỗi giờ, tròn lên. ' +
      'Cảnh báo mẫu: xe chờ thu 5 phút mà nhân viên còn cách xa hơn 25 m; báo giám sát sau thêm 3 phút. Các ngưỡng cấu hình theo từng bãi.</p>';
})();
