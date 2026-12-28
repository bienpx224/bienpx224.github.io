/* Khởi động trang: chuyển tab, thanh điều khiển mô phỏng, vòng lặp vẽ. */
(function (B) {
  var demVe = 0;

  B.chonXe = function (id) { B.tt.chonXeId = id; B.tt.lucCham = Date.now(); B.veNgay(); };
  B.veNgay = function () {
    B.veSoDo(document.getElementById('so-do'));
    B.veDienThoai();
    B.veBangDieuHanh();
    document.getElementById('dong-ho').textContent = B.gio(B.tt.bayGio);
  };

  function tab() {
    var nut = document.querySelectorAll('nav.tab button');
    function mo(id) {
      nut.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'); });
      document.querySelectorAll('section.trang').forEach(function (s) { s.classList.toggle('hien', s.id === id); });
      if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    }
    nut.forEach(function (b) { b.addEventListener('click', function () { mo(b.dataset.tab); }); });
    document.querySelectorAll('[data-mo-tab]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); mo(a.dataset.moTab); window.scrollTo(0, 0); }); });
    function theoHash() { var dau = (location.hash || '').slice(1); mo(document.getElementById(dau) ? dau : 'tong-quan'); }
    window.addEventListener('hashchange', theoHash);
    theoHash();
  }

  function dieuKhien() {
    var $ = function (id) { return document.getElementById(id); };
    $('dk-chay').addEventListener('click', function () { B.tt.chay = !B.tt.chay; this.textContent = B.tt.chay ? '⏸ Tạm dừng' : '▶ Chạy'; });
    $('dk-toc-do').addEventListener('change', function () { B.tt.tocDo = Number(this.value); });
    $('dk-tua').addEventListener('click', function () { for (var i = 0; i < 60; i++) B.buoc(5 / B.tt.tocDo); B.veNgay(); });
    $('dk-nguon').addEventListener('change', function () {
      B.cauHinh.nguon = this.value;
      B.ghi('cau-hinh', 'Đổi nguồn ghi nhận xe vào: ' + (this.value === 'CAMERA' ? 'camera tự nhận diện (giai đoạn camera)' : 'nhân viên chụp ảnh (giai đoạn vận hành)') + '.');
      B.veNgay();
    });
    $('dk-che-do').addEventListener('change', function () {
      B.cauHinh.cheDo = this.value;
      B.ghi('cau-hinh', 'Quản trị đổi chế độ vận hành sang "' + (B.thucTe() ? 'theo thực tế bãi' : 'đúng quy định') + '", có hiệu lực ngay cho mọi thao tác thu từ lúc này. Khoản đã thu giữ nguyên.', 1);
      document.body.classList.toggle('che-do-thuc-te', B.thucTe());
      B.veNgay();
    });
    $('dk-bao-ve').addEventListener('change', function () {
      var bv = B.tt.baoVe; bv.cheDo = this.value; bv.dich = null; bv.mucTieuTay = null;
      B.ghi('cau-hinh', 'Nhân viên ảo: ' + this.options[this.selectedIndex].text + '.');
    });
    $('dk-xe-trong').addEventListener('click', function () { var x = B.themXe(false); if (x) B.chonXe(x.id); });
    $('dk-xe-ngoai').addEventListener('click', function () { var x = B.themXe(true); if (x) B.chonXe(x.id); });
    $('dk-dat-lai').addEventListener('click', function () {
      $('dk-chay').textContent = '⏸ Tạm dừng';
      B.datLai(); B.cauHinh.cheDo = $('dk-che-do').value; B.tt.tocDo = Number($('dk-toc-do').value); B.tt.baoVe.cheDo = $('dk-bao-ve').value; B.veNgay();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    B.datLai();
    tab(); dieuKhien();
    B.ganSuKienDienThoai(); B.ganSuKienBangDieuHanh();
    B.veNgay();
    setInterval(function () {
      if (!B.tt.chay) return;
      B.buoc(0.2);
      // Sơ đồ vẽ 5 lần/giây; điện thoại và bảng điều hành 1 lần/giây cho đỡ giật
      B.veSoDo(document.getElementById('so-do'));
      document.getElementById('dong-ho').textContent = B.gio(B.tt.bayGio);
      if (++demVe % 5 === 0) { B.veDienThoai(); B.veBangDieuHanh(); }
    }, 200);
  });
})(window.BDX);
