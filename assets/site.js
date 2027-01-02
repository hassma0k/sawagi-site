// Language switch (shared by the public pages).
(function () {
  var html = document.documentElement;
  var q = new URLSearchParams(location.search);
  function apply(l) {
    html.lang = l;
    html.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-ar]').forEach(function (e) { e.textContent = e.getAttribute('data-' + l); });
    var b = document.getElementById('lang');
    if (b) b.textContent = l === 'ar' ? 'English' : 'عربي';
    var ti = html.getAttribute('data-title-' + l);
    if (ti) document.title = ti;
    document.dispatchEvent(new CustomEvent('lang', { detail: l }));
  }
  var saved = null;
  try { saved = localStorage.getItem('sawagi.lang'); } catch (e) {}
  // The poster's own link says which language it was printed in; then the visitor's last choice.
  var lang = html.getAttribute('data-fixed') ? html.getAttribute('data-fixed') : q.get('l') === 'en' ? 'en' : q.get('l') === 'ar' ? 'ar' : saved === 'en' ? 'en' : 'ar';
  window.SAWAGI_LANG = function () { return html.lang; };
  document.addEventListener('DOMContentLoaded', function () {
    if (lang === 'en') apply('en');
    var b = document.getElementById('lang');
    if (b) b.addEventListener('click', function () {
      var n = html.lang === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('sawagi.lang', n); } catch (e) {}
      apply(n);
    });
    // Keep the poster / channel name on every store button.
    var c = (q.get('c') || q.get('from') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20);
    if (c) document.querySelectorAll('a.store').forEach(function (a) { a.href = 'go.html?c=' + c; });
  });
})();
