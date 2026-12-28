/* Sơ đồ 2D bãi mẫu bằng SVG: tuyến phố có khúc cua, đoạn vạch, xe theo màu, nhân viên với vòng sai số GPS, camera. */
(function (B) {
  var R = 23; // nửa bề rộng mặt đường (px)

  function duongTuyen(lech) {
    var t = B.tuyen, a = B.diem(0, lech), b = B.diem(t.cua1, lech), c = B.diem(t.cua2, lech), d = B.diem(t.dai, lech);
    var r = t.banKinhCua + lech;
    return 'M' + a.x + ',' + a.y + ' L' + b.x + ',' + b.y + ' A' + r + ',' + r + ' 0 0 1 ' + c.x + ',' + c.y + ' L' + d.x + ',' + d.y;
  }
  function doanThang(tu, den, lech) {
    var a = B.diem(tu, lech), b = B.diem(den, lech);
    return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"';
  }

  function nen() {
    var s = '';
    s += '<path d="' + duongTuyen(0) + '" stroke="#4b5563" stroke-width="' + (R * 2) + '" fill="none"/>';
    s += '<path d="' + duongTuyen(0) + '" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="12 10" fill="none"/>';
    // Vạch chéo ở khoảng ngoài vạch (minh hoạ)
    [[40, 52], [97, 100], [108, 110], [160, 172], [217, 220]].forEach(function (g) {
      for (var m = g[0] + .5; m < g[1]; m += 1.8) {
        var a = B.diem(m, 6), b = B.diem(Math.min(m + 1.2, g[1]), R - 2);
        s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#fde68a" stroke-opacity=".55" stroke-width="1.5"/>';
      }
    });
    B.doanVach.forEach(function (d) {
      s += doanThang(d.tu, d.den, 5) + ' stroke="#fff" stroke-width="2.5"/>';
      [d.tu, d.den].forEach(function (m) { var a = B.diem(m, 5), b = B.diem(m, R); s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#fff" stroke-width="2.5"/>'; });
      var nhan = B.diem((d.tu + d.den) / 2, -42); // nhãn đoạn nằm phía trong, không đè nhãn nhân viên
      s += '<text x="' + nhan.x + '" y="' + (nhan.y + 4) + '" text-anchor="middle" font-size="12" fill="#374151">Đoạn ' + d.id + ' · ' + (d.den - d.tu) + ' m · ~' + d.sucChua + ' chỗ</text>';
    });
    var bot = B.diem(B.viTriBot, -44);
    s += '<g transform="translate(' + (bot.x - 14) + ',' + (bot.y - 9) + ')"><rect width="28" height="18" rx="3" fill="#0f766e"/><text x="14" y="13" text-anchor="middle" font-size="10" fill="#fff">Bốt</text></g>';
    s += '<text x="60" y="152" font-size="13" fill="#6b7280">Bãi mẫu · tuyến 220 m, có khúc cua · vạch trắng = điểm đỗ được thu · vạch vàng chéo = ngoài vạch</text>';
    return s;
  }

  function camera() {
    if (B.cauHinh.nguon !== 'CAMERA') return '';
    var s = '';
    B.cameraM.forEach(function (m) {
      var a = B.diem(Math.max(0, m - 22), R), b = B.diem(Math.min(B.tuyen.dai, m + 22), R), c = B.diem(m, 44);
      s += '<polygon points="' + a.x + ',' + a.y + ' ' + b.x + ',' + b.y + ' ' + c.x + ',' + c.y + '" fill="#38bdf8" fill-opacity=".14" stroke="#38bdf8" stroke-opacity=".5"/>';
      s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="6" fill="#0369a1"/><text x="' + c.x + '" y="' + (c.y + 3) + '" text-anchor="middle" font-size="8" fill="#fff">C</text>';
    });
    return s;
  }

  function xe(x) {
    var mau = B.mauXe(x, B.tt.bayGio), p = B.diem(x.m, 14);
    var to = B.maMau[mau], vien = '#111827', net = '', rong = 1;
    if (mau === 'chua') { to = '#fff'; vien = '#6b7280'; net = ' stroke-dasharray="3 2"'; }
    if (!x.doanId && mau !== 'ra') { vien = '#7c3aed'; net = ' stroke-dasharray="3 2"'; rong = 2.2; }
    if (B.tt.chonXeId === x.id) { vien = '#1d4ed8'; rong = 3; net = ''; }
    var lop = mau === 'do' ? ' class="xe-do"' : (x.moi && Date.now() - x.moi < 4000 ? ' class="xe-moi"' : '');
    var tieuDe = x.bienSo + ' · ' + B.tenMau[mau] + (x.ghiNhan ? ' · đỗ ' + B.thoiLuong(B.phutDo(x, B.tt.bayGio)) : '');
    return '<g data-id="' + x.id + '" style="cursor:pointer" transform="translate(' + p.x + ',' + p.y + ') rotate(' + p.goc + ')"' + lop + '>' +
      '<title>' + tieuDe + '</title><rect x="-10" y="-6" width="20" height="12" rx="3" fill="' + to + '" stroke="' + vien + '" stroke-width="' + rong + '"' + net +
      (mau === 'ra' ? ' opacity=".45"' : '') + '/><rect x="4" y="-4.5" width="4" height="9" rx="1" fill="#fff" fill-opacity=".55"/></g>';
  }

  function baoVe() {
    var bv = B.tt.baoVe, p = B.diem(bv.mHienThi, 34), r = 66;
    return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="#2563eb" fill-opacity=".09" stroke="#2563eb" stroke-opacity=".35" stroke-dasharray="4 3"/>' +
      '<circle cx="' + p.x + '" cy="' + p.y + '" r="7" fill="#2563eb" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + p.x + '" y="' + (p.y + (p.y < 150 ? -12 : 20)) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">NV ' + bv.ten.split(' ').pop() + '</text>';
  }

  B.veSoDo = function (el) {
    if (!el._nen) { el._nen = true; el.addEventListener('pointerdown', function (e) { var g = e.target.closest('[data-id]'); if (g) B.chonXe(g.getAttribute('data-id')); }); }
    el.innerHTML = '<svg viewBox="0 -30 1110 360" role="img" aria-label="Sơ đồ 2D bãi mẫu">' + nen() + camera() +
      B.tt.xe.map(xe).join('') + baoVe() + '</svg>';
  };
})(window.BDX);
