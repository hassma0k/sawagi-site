// Domestic worker dues: the same rules as the app (src/lib/workers.ts, dues()). Nothing is sent
// anywhere; the numbers stay in the visitor's browser.
// The amounts are the same in the rules in force today (decision 40676: articles 12 and 22) and in the new ones
// that start in March 2027 (decision 118977: articles 17 and 30), so the date never changes the sum.
(function () {
  var MA = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var ME = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var $ = function (id) { return document.getElementById(id); };
  var ar = function () { return document.documentElement.lang === 'ar'; };
  var L = function (a, e) { return ar() ? a : e; };
  var last = null;
  function digits(s) { return Number(String(s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[^\d.]/g, '')); }
  function addYears(d, n) { var r = new Date(d.getFullYear() + n, d.getMonth(), d.getDate()); if (r.getMonth() !== d.getMonth()) r.setDate(0); return r; }
  /** kind 'end': the contract ends on that day. kind 'leave': the worker travels on leave and comes back. */
  function dues(start, salary, took, day, kind) {
    var on = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    var k = 0; while (addYears(start, 2 * (k + 1)) <= on) k++;
    var a = 0; while (addYears(start, 4 * (a + 1)) <= on) a++;
    var leaves = took ? 0 : k, leaving = kind !== 'leave';
    var leaveCash = (leaving ? leaves : Math.min(leaves, 1)) * salary, award = leaving ? a * salary : 0;
    return { years: k, leaves: leaves, nextLeave: addYears(start, 2 * (k + 1)), awards: a, nextAward: addYears(start, 4 * (a + 1)), leaveCash: leaveCash, award: award, total: leaveCash + award };
  }
  window.sawagiDues = dues;
  function money(v) { return v.toLocaleString('en-US') + ' ' + L('ريال', 'SAR'); }
  function date(d) { return d.getDate() + ' ' + (ar() ? MA : ME)[d.getMonth()] + ' ' + d.getFullYear(); }
  function options(from, to, step) { var h = ''; for (var i = from; step > 0 ? i <= to : i >= to; i += step) h += '<option value="' + i + '">' + i + '</option>'; return h; }
  function fillRow(p, first, lastYear, step, def) {
    var keep = [$(p + 'd').value, $(p + 'm').value, $(p + 'y').value];
    $(p + 'd').innerHTML = options(1, 31, 1);
    $(p + 'm').innerHTML = (ar() ? MA : ME).map(function (n, i) { return '<option value="' + i + '">' + n + '</option>'; }).join('');
    $(p + 'y').innerHTML = options(first, lastYear, step);
    $(p + 'd').value = keep[0] || def[0]; $(p + 'm').value = keep[1] || def[1]; $(p + 'y').value = keep[2] || def[2];
  }
  function fill() {
    var now = new Date(), y = now.getFullYear();
    fillRow('', y, y - 30, -1, [1, now.getMonth(), y - 2]);
    fillRow('e', y - 1, y + 3, 1, [now.getDate(), now.getMonth(), y]);
  }
  function read(p) { var y = Number($(p + 'y').value), m = Number($(p + 'm').value), d = Number($(p + 'd').value); return new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate())); }
  function kind() { return document.querySelector('input[name=kind]:checked').value; }
  function service(start, end) {
    var m = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() - (end.getDate() < start.getDate() ? 1 : 0);
    var y = Math.floor(m / 12), mm = m % 12;
    if (!m) return L('أقل من شهر', 'under a month');
    return L((y ? (y === 1 ? 'سنة' : y === 2 ? 'سنتين' : y + (y <= 10 ? ' سنوات' : ' سنة')) : '') + (y && mm ? ' و' : '') + (mm ? (mm === 1 ? 'شهر' : mm === 2 ? 'شهرين' : mm + (mm <= 10 ? ' أشهر' : ' شهراً')) : ''),
      (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && mm ? ' and ' : '') + (mm ? mm + (mm === 1 ? ' month' : ' months') : ''));
  }
  /** The lines of the result, for the page and for WhatsApp. */
  function lines(v, r) {
    var next = L('القادمة ', 'Next: ') + date(r.nextLeave);
    if (v.kind === 'leave') {
      var out = [[L('راتب إجازة 30 يوماً', 'Pay for 30 days of leave'), r.leaves ? money(r.leaveCash) : next],
        [L('تذكرة ذهاب وعودة', 'Return ticket'), r.leaves ? L('عليك', 'You pay') : next]];
      if (r.leaves > 1) out.push([L('إجازات سابقة لم يأخذها', 'Earlier leaves not taken'), String(r.leaves - 1)]);
      out.push([L('مكافأة نهاية الخدمة', 'End-of-service award'), L('عند انتهاء العقد', 'When the contract ends')]);
      return out;
    }
    return [[L('إجازات لم يأخذها', 'Leave not taken'), r.leaves ? money(r.leaveCash) : L('لا شيء', 'None')],
      [L('مكافأة نهاية الخدمة', 'End-of-service award'), r.awards ? money(r.award) : L('تكتمل ', 'Completes ') + date(r.nextAward)],
      [L('تذكرة العودة', 'One-way ticket home'), r.years ? L('عليك', 'You pay') : L('حسب سبب انتهاء العقد', 'Depends on why it ended')]];
  }
  function show() {
    if (!last) return;
    var r = dues(last.start, last.salary, last.took, last.end, last.kind);
    $('len').textContent = last.kind === 'leave'
      ? L('إجازة تبدأ ' + date(last.end) + '، بعد خدمة ' + service(last.start, last.end), 'Leave from ' + date(last.end) + ', after ' + service(last.start, last.end))
      : L('ينتهي العقد ' + date(last.end) + '، بعد خدمة ' + service(last.start, last.end), 'Contract ends ' + date(last.end) + ', after ' + service(last.start, last.end));
    $('total').textContent = r.total ? money(r.total) : L('لا مبلغ مستحق', 'No cash due');
    $('rows').innerHTML = lines(last, r).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');
    $('out').hidden = false;
  }
  function message() {
    var r = dues(last.start, last.salary, last.took, last.end, last.kind);
    return [last.kind === 'leave' ? L('حساب إجازة العامل المنزلي (تقدير)', 'Domestic worker leave (estimate)') : L('حساب نهاية خدمة العامل المنزلي (تقدير)', 'Domestic worker end of service (estimate)'),
      L('من ', 'From ') + date(last.start) + L(' إلى ', ' to ') + date(last.end)]
      .concat(lines(last, r).map(function (x) { return '• ' + x[0] + ': ' + x[1]; }))
      .concat(['*' + L('المجموع: ', 'Total: ') + money(r.total) + '*', '', L('احسبها مجاناً: ', 'Work yours out free: ') + 'https://hassma0k.github.io/sawagi-site/dues.html?c=wa']).join('\n');
  }
  window.sawagiDuesMessage = message;
  function labels() { $('elabel').textContent = kind() === 'leave' ? L('يوم السفر', 'Travel date') : L('آخر يوم عمل', 'Last working day'); }
  document.addEventListener('DOMContentLoaded', function () {
    fill(); labels();
    document.querySelectorAll('input[name=kind]').forEach(function (i) { i.addEventListener('change', labels); });
    $('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var s = digits($('sal').value), start = read(''), end = read('e');
      $('err').textContent = '';
      if (!(s > 0) || s >= 100000) { $('err').textContent = L('اكتب الراتب بالأرقام', 'Write the salary in numbers'); $('sal').focus(); return; }
      if (start > end) { $('err').textContent = L('أول يوم عمل بعد آخر يوم. راجع التاريخين.', 'The first day is after the last day. Check both dates.'); $('d').focus(); return; }
      last = { start: start, end: end, salary: s, took: $('took').checked, kind: kind() };
      show();
      $('out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('share').addEventListener('click', function () { window.open('https://wa.me/?text=' + encodeURIComponent(message()), '_blank', 'noopener'); });
  });
  document.addEventListener('lang', function () { fill(); labels(); show(); });
})();
