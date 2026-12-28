/* Sửa biển số, huỷ lượt ghi nhầm hoặc ghi trùng.
 * Nhân viên chỉ GỬI yêu cầu huỷ; giám sát duyệt. Lượt đã huỷ vẫn nằm trong nhật ký, không tính thất thu.
 * Chỉ huỷ được lượt chưa thu đồng nào. */
(function (B) {
  var LY_DO = ['Ghi trùng một xe', 'Ghi nhầm xe không đỗ tại bãi', 'Chụp nhầm, sai biển số không sửa được'];

  B.nutSuaHuy = function (x) {
    if (x.gioRa) return '';
    if (x.choHuy) return '<div class="ly-do-khoa">Đã gửi yêu cầu huỷ (' + x.choHuy + '). Đang chờ giám sát duyệt.</div>';
    return '<button class="nut-lon phu2" data-hd="mo-sua" data-id="' + x.id + '">✎ Sửa biển số · Huỷ lượt ghi nhầm</button>';
  };

  /** Xử lý các nút sửa/huỷ trên điện thoại. Trả true nếu đã xử lý. */
  B.xuLyHuy = function (hd, xe, moLopPhu, dongLopPhu) {
    if (hd === 'mo-sua' && xe) {
      B.ui.lopPhu = { loai: 'sua', xeId: xe.id };
      var daThu = xe.daThu > 0 || B.tienDangCho(xe) > 0;
      moLopPhu('<h3>Sửa lượt đỗ · ' + xe.bienSo + '</h3>' +
        '<label class="nho">Biển số đúng</label><input id="sua-bien" value="' + xe.bienSo + '" maxlength="12">' +
        '<button class="nut-lon qr" data-hd="luu-bien">Lưu biển số</button>' +
        (daThu ? '<div class="ly-do-khoa">Lượt đã thu tiền hoặc đang chờ QR: không huỷ được.</div>'
          : '<label class="nho">Huỷ lượt vì</label><select id="huy-ly-do">' + LY_DO.map(function (l) { return '<option>' + l + '</option>'; }).join('') +
            '</select><button class="nut-lon tm" data-hd="gui-huy">Gửi giám sát duyệt huỷ</button>') +
        '<button class="nut-lon phu2" data-hd="dong">Đóng</button>');
      return true;
    }
    var lp = B.ui.lopPhu, x = lp && lp.loai === 'sua' ? B.timXe(lp.xeId) : null;
    if (hd !== 'luu-bien' && hd !== 'gui-huy') return false;
    if (x && !x.gioRa && hd === 'luu-bien') {
      var moi = document.getElementById('sua-bien').value.trim().toUpperCase().replace(/[^0-9A-Z.\-]/g, '');
      if (moi && moi !== x.bienSo) { B.ghiXe(x, 'Sửa biển số ' + x.bienSo + ' thành ' + moi); B.ghi('sua', 'Nhân viên sửa biển số ' + x.bienSo + ' thành ' + moi + '.'); x.bienSo = moi; }
    } else if (x && !x.gioRa && x.daThu === 0 && B.tienDangCho(x) === 0) {
      x.choHuy = document.getElementById('huy-ly-do').value;
      B.ghiXe(x, 'Gửi yêu cầu huỷ lượt: ' + x.choHuy);
      B.ghi('huy', 'Chờ duyệt huỷ lượt ' + x.bienSo + ': ' + x.choHuy + '.', 1);
    }
    dongLopPhu();
    return true;
  };

  B.veChoDuyetHuy = function () {
    return B.tt.xe.filter(function (x) { return x.choHuy && !x.gioRa; }).map(function (x) {
      return '<div class="canh-bao cho-duyet"><b>Chờ duyệt huỷ lượt</b> ' + x.bienSo + ' · ' + x.choHuy +
        '<div style="margin-top:4px;display:flex;gap:6px"><button class="nut nho" data-bdh="duyet-huy" data-id="' + x.id + '">Duyệt huỷ</button>' +
        '<button class="nut nho" data-bdh="tu-choi-huy" data-id="' + x.id + '">Từ chối</button></div></div>';
    }).join('');
  };

  B.duyetHuy = function (id, dongY) {
    var x = B.timXe(id);
    if (!x || !x.choHuy) return;
    var lyDo = x.choHuy;
    x.choHuy = null;
    if (!dongY) { B.ghiXe(x, 'Giám sát từ chối huỷ lượt'); B.ghi('huy', 'Giám sát từ chối huỷ lượt ' + x.bienSo + '.'); return; }
    x.daHuy = true; x.gioRa = B.tt.bayGio; B.tt.daHuy = (B.tt.daHuy || 0) + 1;
    if (B.tt.chonXeId === x.id) B.tt.chonXeId = null;
    B.ghiXe(x, 'Giám sát duyệt huỷ lượt: ' + lyDo);
    B.ghi('huy', 'Giám sát duyệt huỷ lượt ' + x.bienSo + ' (' + lyDo + '). Không tính thất thu, vẫn lưu vết.', 1);
  };
})(window.BDX);
