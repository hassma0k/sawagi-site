// Language switch + "is 2.1 live yet?" (shared by the home page and the dues calculator).
(function () {
  var html = document.documentElement;
  var q = new URLSearchParams(location.search);
  function apply(l) {
    html.lang = l;
    html.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-ar]').forEach(function (e) { e.textContent = e.getAttribute('data-' + l); });
    var b = document.getElementById('lang');
    if (b) b.textContent = l === 'ar' ? 'English' : 'عربي';
    document.dispatchEvent(new CustomEvent('lang', { detail: l }));
  }
  var saved = null;
  try { saved = localStorage.getItem('sawagi.lang'); } catch (e) {}
  // The poster's own link says which language it was printed in; then the visitor's last choice.
  var lang = q.get('l') === 'en' ? 'en' : q.get('l') === 'ar' ? 'ar' : saved === 'en' ? 'en' : 'ar';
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
    var c = (q.get('c') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20);
    if (c) document.querySelectorAll('a.store').forEach(function (a) { a.href = 'go.html?c=' + c; });
  });
  // Apple's public lookup says which version is on the App Store. Until 2.1 is approved the page
  // only describes what the current version does; the day it goes live the page updates itself.
  window.sawagiVersion = function (r) {
    var v = r && r.results && r.results[0] && r.results[0].version;
    if (!v) return;
    var p = v.split('.').map(Number);
    if (p[0] > 2 || (p[0] === 2 && p[1] >= 1)) html.classList.add('v21-live');
  };
  if (q.get('v') === '21') html.classList.add('v21-live');
  var s = document.createElement('script');
  s.src = 'https://itunes.apple.com/lookup?id=6806620276&country=sa&callback=sawagiVersion';
  s.async = true;
  document.head.appendChild(s);
})();
