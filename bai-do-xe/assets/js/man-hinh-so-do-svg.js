/* Tab "Màn hình dự kiến" — đồ hoạ SVG dùng chung: sơ đồ đoạn phố (ngang hoặc dọc), mã QR minh hoạ,
   biểu đồ cột, biểu tượng. Chỉ vẽ từ dữ liệu mẫu MH.* (không phụ thuộc mô phỏng). */
(function () {
  var MH = window.MH = window.MH || {};
  var MAU = { xanh: '#16a34a', do: '#dc2626', vang: '#eab308', tim: '#f5f3ff' };

  /**
   * Sơ đồ đoạn phố. opt: { tu, den (mét), dai (px theo chiều dọc tuyến), doc (true = dọc),
   * chon (biển số đang chọn), bam (true = xe bấm được), nv (['An',...]), cam (vẽ camera Bản 2), loc (màu cần làm mờ) }
   */
  MH.soDo = function (opt) {
    var tu = opt.tu, den = opt.den, L = opt.dai, s = (L - 24) / (den - tu), doc = !!opt.doc;
    var W = doc ? 300 : L, H = doc ? L : 150, o = '';
    function P(a, c) { var x = 12 + (a - tu) * s; return doc ? { x: c + 100, y: x } : { x: x, y: c }; }
    function hcn(a, c, da, dc, thuocTinh) {
      var p = P(a, c); return '<rect x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" width="' + (doc ? dc : da * s).toFixed(1) +
        '" height="' + (doc ? da * s : dc).toFixed(1) + '" ' + thuocTinh + '/>';
    }
    function chu(a, c, t, thuocTinh) { var p = P(a, c); return '<text x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" ' + (thuocTinh || '') + '>' + t + '</text>'; }
    // Vỉa hè, làn đỗ, mặt đường
    o += hcn(tu - 1, 26, den - tu + 2, 14, 'fill="#e7e5e4"');
    o += hcn(tu - 1, 40, den - tu + 2, 96, 'fill="#4b5563"');
    o += hcn(tu - 1, 104, den - tu + 2, 2, 'fill="#fff" opacity=".45"');
    // Khoảng ngoài vạch: gạch chéo vàng
    var mocs = [tu].concat(MH.doan.reduce(function (a, d) { return a.concat([d.tu, d.den]); }, []), [den]);
    for (var i = 0; i < mocs.length; i += 2) {
      for (var m = Math.max(tu, mocs[i]) + 1; m < Math.min(den, mocs[i + 1]) - 1; m += 3) {
        var a1 = P(m, 44), b1 = P(m + 2.2, 66);
        o += '<line x1="' + a1.x + '" y1="' + a1.y + '" x2="' + b1.x + '" y2="' + b1.y + '" stroke="#fde68a" stroke-opacity=".6" stroke-width="1.4"/>';
      }
    }
    MH.doan.forEach(function (d) {
      if (d.den < tu || d.tu > den) return;
      o += hcn(d.tu, 68, d.den - d.tu, 2.5, 'fill="#fff"') + hcn(d.tu, 40, 0.4, 30, 'fill="#fff"') + hcn(d.den - 0.4, 40, 0.4, 30, 'fill="#fff"');
      var soXe = MH.dem(function (x) { return x.doan === d.id; });
      var giua = (d.tu + d.den) / 2;
      o += doc ? chu(giua, 22, 'Đoạn ' + d.id, 'text-anchor="end" font-size="12" font-weight="700" fill="#111827"') +
        chu(giua + 15 / s, 22, soXe + '/' + d.cho, 'text-anchor="end" font-size="11" fill="#6b7280"')
        : chu(giua, 18, 'Đoạn ' + d.id + ' · ' + soXe + '/' + d.cho + ' chỗ', 'text-anchor="middle" font-size="14" font-weight="600" fill="#374151"');
    });
    // Bốt
    if (MH.bai.bot > tu && MH.bai.bot < den) o += hcn(MH.bai.bot - 3, 8, 6, 16, 'rx="3" fill="#0f766e"') +
      (doc ? chu(MH.bai.bot + 1, 16, 'Bốt', 'text-anchor="middle" font-size="8" fill="#fff"') : chu(MH.bai.bot, 20, 'Bốt', 'text-anchor="middle" font-size="9" fill="#fff"'));
    // Camera (Bản 2)
    if (opt.cam) [[5, 'C1'], [57, 'C2'], [115, 'C3'], [177, 'C4']].forEach(function (c) {
      if (c[0] < tu || c[0] > den) return;
      var p = P(c[0], 30); o += '<path d="M' + p.x + ',' + p.y + ' l-26,-22 h52 z" fill="#f59e0b" opacity=".18"/>' + hcn(c[0] - 1.5, 24, 3, 9, 'rx="2" fill="#92400e"') +
        chu(c[0], 14, c[1], 'text-anchor="middle" font-size="10" font-weight="700" fill="#92400e"');
    });
    // Xe
    MH.xe.forEach(function (x) {
      if (x.vt < tu || x.vt > den) return;
      var mo = opt.loc && opt.loc.indexOf(x.mau) < 0, chon = opt.chon === x.bs, tim = x.mau === 'tim';
      var nen = MAU[x.mau], vien = chon ? 'stroke="#111827" stroke-width="2.5"' : tim ? 'stroke="#7c3aed" stroke-width="2" stroke-dasharray="3 2"' : 'stroke="#fff" stroke-width="1"';
      o += '<g class="mh-xe-g' + (x.mau === 'do' ? ' mh-nhay' : '') + '"' + (mo ? ' opacity=".18"' : '') +
        (opt.bam ? ' data-mh-xe="' + x.bs + '" tabindex="0" role="button" aria-label="Xe ' + x.bs + '"' : '') + '>' +
        '<title>' + x.bs + ' · ' + MH.TEN_MAU[x.mau] + '</title>' + hcn(x.vt - 1.9, tim ? 46 : 44, 3.8, 20, 'rx="3" fill="' + nen + '" ' + vien) + '</g>';
    });
    // Nhân viên thu: chấm + vòng sai số
    (opt.nv || []).forEach(function (k) {
      var n = MH.nguoi[k], p = P(n.vt, 92);
      if (n.vt < tu || n.vt > den) return;
      o += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (n.saiSo * s).toFixed(1) + '" fill="#3b82f6" fill-opacity=".16" stroke="#3b82f6" stroke-dasharray="3 2"/>' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="6" fill="#2563eb" stroke="#fff" stroke-width="2"/>' +
        chu(n.vt, 122, k === opt.ban ? 'Bạn' : k, 'text-anchor="middle" font-size="11" font-weight="700" fill="#fff"');
    });
    o += opt.them || ''; // lớp vẽ thêm (cùng hệ toạ độ), ví dụ điểm kéo khi sửa đoạn
    return '<svg class="mh-sodo" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Sơ đồ đoạn phố">' + o + '</svg>';
  };

  /** Sơ đồ cả bãi chia hai hàng (đầu phố → bốt, bốt → cuối phố) cho màn quản trị; opt như soDo, them2 = lớp vẽ thêm cho hàng 2. */
  MH.soDoHaiHang = function (opt) {
    return [[-4, 108, 'Đầu phố → bốt'], [106, 222, 'Bốt → cuối phố']].map(function (h, i) {
      var o = {}; for (var k in opt) o[k] = opt[k];
      o.tu = h[0]; o.den = h[1]; o.dai = 900; o.them = i ? opt.them2 : '';
      return '<div class="mh-hang-sodo"><span>' + h[2] + '</span>' + MH.soDo(o) + '</div>';
    }).join('');
  };

  /** Mã QR minh hoạ (không quét được): 25×25 ô, ba ô định vị, phần còn lại sinh theo seed. */
  MH.qr = function (seed, px) {
    var n = 25, d = '', r = seed;
    function rnd() { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; }
    function dinhVi(x, y) { return x < 8 && y < 8 || x > n - 9 && y < 8 || x < 8 && y > n - 9; }
    function oDinhVi(x, y) { var a = x > n - 9 ? x - (n - 7) : x, b = y > n - 9 ? y - (n - 7) : y; if (a < 0 || b < 0 || a > 6 || b > 6) return false; return a === 0 || b === 0 || a === 6 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5); }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var den = dinhVi(x, y) ? oDinhVi(x, y) : (y === 6 || x === 6) ? (x + y) % 2 === 0 : rnd() > 0.52;
      if (den) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" width="' + px + '" height="' + px + '" role="img" aria-label="Mã QR thanh toán (minh hoạ)" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#111827"/></svg>';
  };

  /** Biểu đồ cột đơn giản. ds = [[nhãn, giá trị]]; dinhDang = hàm hiển thị nhãn giá trị. */
  MH.cot = function (ds, w, h, mau, dinhDang) {
    var max = Math.max.apply(null, ds.map(function (x) { return x[1]; })) * 1.15, bw = (w - 40) / ds.length, o = '';
    [0, .25, .5, .75, 1].forEach(function (t) { var y = 10 + (h - 40) * (1 - t); o += '<line x1="34" x2="' + w + '" y1="' + y + '" y2="' + y + '" stroke="#e5e7eb"/><text x="30" y="' + (y + 4) + '" font-size="10" fill="#9ca3af" text-anchor="end">' + Math.round(max * t / 1e5) / 10 + 'tr</text>'; });
    ds.forEach(function (x, i) {
      var bh = (h - 40) * x[1] / max, bx = 40 + i * bw + bw * .18, by = 10 + (h - 40) - bh;
      o += '<rect x="' + bx + '" y="' + by + '" width="' + bw * .64 + '" height="' + bh + '" rx="3" fill="' + (x[2] || mau) + '"/>' +
        '<text x="' + (bx + bw * .32) + '" y="' + (by - 4) + '" font-size="10" text-anchor="middle" fill="#374151">' + dinhDang(x[1]) + '</text>' +
        '<text x="' + (bx + bw * .32) + '" y="' + (h - 14) + '" font-size="11" text-anchor="middle" fill="#6b7280">' + x[0] + '</text>';
    });
    return '<svg class="mh-cot" viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Biểu đồ cột">' + o + '</svg>';
  };

  // Biểu tượng nét (24×24)
  var IC = {
    ds: 'M4 6h16M4 12h16M4 18h10', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', cong: 'M12 5v14M5 12h14',
    chuong: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0', nguoi: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0',
    cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z', khoa: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',
    tick: 'M5 12l4 4 10-10', dinhvi: 'M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
    nha: 'M4 11l8-7 8 7v9H4z', cot: 'M5 20V10M12 20V4M19 20v-7', banh: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-2V4h-4v2l-2 2-2-1-2 4 2 1v0l-2 1 2 4 2-1 2 2v2h4v-2l2-2 2 1 2-4z',
    nhom: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 19a6 6 0 0112 0M16 11a3 3 0 100-6M21 19a6 6 0 00-4-5.6', canh: 'M12 3l10 18H2zM12 10v5M12 18v.5',
    tien: 'M3 7h18v10H3zM12 15a3 3 0 100-6 3 3 0 000 6z', tep: 'M6 3h8l4 4v14H6zM14 3v4h4', xe: 'M5 16V11l2-5h10l2 5v5M5 16h14M7 19v-3M17 19v-3',
    tim: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5', loc: 'M4 5h16l-6 7v6l-4 2v-8z', tai: 'M12 4v11M7 10l5 5 5-5M5 20h14'
  };
  MH.ic = function (ten, c) { c = c || 18; return '<svg class="mh-ic" viewBox="0 0 24 24" width="' + c + '" height="' + c + '" aria-hidden="true"><path d="' + IC[ten] + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
})();
