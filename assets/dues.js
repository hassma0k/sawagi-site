// Domestic worker dues: the same rules as the app (src/lib/workers.ts, dues()). Nothing is sent
// anywhere; the numbers stay in the visitor's browser.
(function () {
  var MA = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var ME = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var $ = function (id) { return document.getElementById(id); };
  var ar = function () { return document.documentElement.lang === 'ar'; };
  var L = function (a, e) { return ar() ? a : e; };
  var last = null;
  function digits(s) { return Number(String(s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[^\d.]/g, '')); }
  function addYears(d, n) { var r = new Date(d.getFullYear() + n, d.getMonth(), d.getDate()); if (r.getMonth() !== d.getMonth()) r.setDate(0); return r; }
  function dues(start, salary, took, now) {
    now = now || new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var k = 0; while (addYears(start, 2 * (k + 1)) <= today) k++;
    var a = 0; while (addYears(start, 4 * (a + 1)) <= today) a++;
    var leaves = took ? 0 : k;
    return { leaves: leaves, nextLeave: addYears(start, 2 * (k + 1)), awards: a, nextAward: addYears(start, 4 * (a + 1)), leaveCash: leaves * salary, award: a * salary, total: (leaves + a) * salary };
  }
  window.sawagiDues = dues;
  function money(v) { return v.toLocaleString('en-US') + ' ' + L('ريال', 'SAR'); }
  function date(d) { return d.getDate() + ' ' + (ar() ? MA : ME)[d.getMonth()] + ' ' + d.getFullYear(); }
  function fill() {
    var now = new Date(), keep = [$('d').value, $('m').value, $('y').value], h = '';
    for (var i = 1; i <= 31; i++) h += '<option value="' + i + '">' + i + '</option>'; $('d').innerHTML = h;
    h = ''; for (i = 0; i < 12; i++) h += '<option value="' + i + '">' + (ar() ? MA : ME)[i] + '</option>'; $('m').innerHTML = h;
    h = ''; for (i = now.getFullYear(); i >= now.getFullYear() - 30; i--) h += '<option value="' + i + '">' + i + '</option>'; $('y').innerHTML = h;
    $('d').value = keep[0] || 1; $('m').value = keep[1] || now.getMonth(); $('y').value = keep[2] || now.getFullYear() - 2;
  }
  function row(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function show() {
    if (!last) return;
    var r = dues(last.start, last.salary, last.took), now = new Date();
    var m = (now.getFullYear() - last.start.getFullYear()) * 12 + now.getMonth() - last.start.getMonth() - (now.getDate() < last.start.getDate() ? 1 : 0);
    var y = Math.floor(m / 12), mm = m % 12;
    $('len').textContent = L('لو انتهى العقد اليوم، بعد خدمة ' + (y ? (y === 1 ? 'سنة' : y === 2 ? 'سنتان' : y + (y <= 10 ? ' سنوات' : ' سنة')) : '') + (y && mm ? ' و' : '') + (mm ? (mm === 1 ? 'شهر' : mm === 2 ? 'شهران' : mm + (mm <= 10 ? ' أشهر' : ' شهراً')) : '') + (m ? '' : 'أقل من شهر'), 'If the contract ended today, after ' + (m ? (y ? y + ' yr ' : '') + (mm ? mm + ' mo' : '') : 'under a month'));
    $('total').textContent = r.total ? money(r.total) : L('لا شيء مستحق بعد', 'Nothing is due yet');
    $('rows').innerHTML =
      row(L('إجازة 30 يوماً كل سنتين', '30 days of leave every 2 years'), r.leaves ? money(r.leaveCash) : L('القادمة ', 'Next: ') + date(r.nextLeave)) +
      row(L('تذكرة ذهاب وعودة كل سنتين', 'Return ticket every 2 years'), r.leaves ? L('مستحقة مع الإجازة', 'Due with the leave') : L('القادمة ', 'Next: ') + date(r.nextLeave)) +
      row(L('مكافأة نهاية الخدمة', 'End-of-service award'), r.awards ? money(r.award) : L('تكتمل ', 'Completes ') + date(r.nextAward));
    $('out').hidden = false;
  }
  document.addEventListener('DOMContentLoaded', function () {
    fill();
    $('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var s = digits($('sal').value), y = Number($('y').value), mo = Number($('m').value), d = Number($('d').value);
      var start = new Date(y, mo, Math.min(d, new Date(y, mo + 1, 0).getDate()));
      $('err').textContent = '';
      if (!(s > 0) || s >= 100000) { $('err').textContent = L('اكتب الراتب بالأرقام', 'Write the salary in numbers'); $('sal').focus(); return; }
      if (start > new Date()) { $('err').textContent = L('أول يوم عمل في المستقبل', 'The first working day is in the future'); return; }
      last = { start: start, salary: s, took: $('took').checked };
      show();
      $('out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('share').addEventListener('click', function () {
      var r = dues(last.start, last.salary, last.took);
      var t = L('مستحقات العامل المنزلي حتى اليوم (تقدير): ', 'Domestic worker dues as of today (estimate): ') + money(r.total) + '\n' + L('احسبها مجاناً: ', 'Work yours out free: ') + 'https://hassma0k.github.io/sawagi-site/dues.html';
      window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
    });
  });
  document.addEventListener('lang', function () { fill(); show(); });
})();
