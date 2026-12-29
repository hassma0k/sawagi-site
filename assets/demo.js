// The live example in the hero: pick the driver's language and the same message rewrites itself, then he taps
// "arrived" and your alert comes in. The words are the app's own (driverSchedule.ts and c.js).
// It plays once by itself; the first tap takes over. With reduced motion nothing plays, the buttons still work.
(function () {
  var root = document.getElementById('demo');
  if (!root || !window.IntersectionObserver) return;
  var $ = function (id) { return document.getElementById(id); };
  var here = $('demo-here'), ping = $('demo-ping'), say = $('demo-say'), ctl = $('demo-ctl');
  var finger = root.querySelector('.finger');
  var chips = [].slice.call(root.querySelectorAll('.chip'));
  var msgs = [].slice.call(root.querySelectorAll('.msg'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAY = {
    ask: ['السائق يضغط «وصلت» من نفس الرسالة، ويجيك إشعار.', 'The driver taps “Arrived” in the same message and you get an alert.'],
    end: ['السائق ضغط «وصلت»، ووصلك الإشعار. بدون تتبّع.', 'The driver tapped “Arrived” and you got the alert. No tracking.']
  };
  var CTL = { pause: ['إيقاف مؤقت', 'Pause'], play: ['تشغيل', 'Play'], again: ['إعادة', 'Replay'] };
  var lang = 'ur', done = true, state = 'wait', t = 0, last = 0, next = 0, raf = 0, seen = false, lit = false;
  var en = function () { return document.documentElement.lang === 'en' ? 1 : 0; };

  function tell(k) {
    say.dataset.ar = SAY[k][0];
    say.dataset.en = SAY[k][1];
    if (say.textContent !== SAY[k][en()]) say.textContent = SAY[k][en()];
  }
  function set(l, arrived) {
    lang = l;
    done = arrived;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.l === l ? 'true' : 'false'); });
    msgs.forEach(function (m) { m.classList.toggle('on', m.dataset.l === l); });
    here.lang = l;
    here.dir = l === 'ur' ? 'rtl' : 'ltr';
    here.textContent = here.dataset[l].split('|')[done ? 1 : 0];
    here.classList.toggle('is-done', done);
    ping.classList.toggle('is-on', done);
    tell(done ? 'end' : 'ask');
  }
  function chip(l) { return chips.filter(function (c) { return c.dataset.l === l; })[0]; }
  function point(el) {
    var a = root.getBoundingClientRect(), b = el.getBoundingClientRect();
    finger.style.translate = (b.left - a.left + b.width / 2) + 'px ' + (b.top - a.top + b.height * 0.9) + 'px';
    finger.classList.add('is-on');
  }
  function press(el) {
    finger.classList.add('is-tap');
    el.classList.add('is-tap');
    setTimeout(function () { finger.classList.remove('is-tap'); el.classList.remove('is-tap'); }, 200);
  }
  function hideFinger() { finger.classList.remove('is-on'); }

  var BEATS = [
    [0, function () { set('ur', false); }],
    [700, function () { point(chip('hi')); }],
    [1300, function () { press(chip('hi')); set('hi', false); }],
    [3100, function () { point(chip('bn')); }],
    [3700, function () { press(chip('bn')); set('bn', false); }],
    [5400, function () { point(chip('ur')); }],
    [6000, function () { press(chip('ur')); set('ur', false); }],
    [7300, function () { point(here); }],
    [7950, function () { press(here); set('ur', true); }],
    [8800, hideFinger],
    [9600, function () { stop(); chip('hi').classList.add('is-hint'); glow(); }]
  ];
  function glow() {
    if (lit) return;
    lit = true;
    var b = document.querySelector('.hero2 a.store');
    if (b) b.classList.add('is-lit');
  }
  function stop() { state = 'done'; hideFinger(); show(); }
  function show() {
    var s = state === 'done' ? 'again' : state === 'pause' ? 'play' : 'pause';
    ctl.dataset.s = s;
    ctl.title = CTL[s][en()];
    ctl.setAttribute('aria-label', CTL[s][en()]);
  }
  function tick(now) {
    raf = 0;
    if (state !== 'play' || !seen || document.hidden) return;
    if (last) t += Math.min(now - last, 100);
    last = now;
    while (next < BEATS.length && t >= BEATS[next][0]) BEATS[next++][1]();
    run(true);
  }
  function run(more) {
    if (state !== 'play' || raf || !seen || document.hidden) return;
    if (!more) last = 0;
    raf = requestAnimationFrame(tick);
  }
  function start() {
    chips.forEach(function (c) { c.classList.remove('is-hint'); });
    t = next = 0;
    state = 'play';
    show();
    run();
  }
  function take() {
    chips.forEach(function (c) { c.classList.remove('is-hint'); });
    if (state !== 'done') stop();
  }

  chips.forEach(function (c) { c.addEventListener('click', function () { take(); set(c.dataset.l, false); }); });
  here.addEventListener('click', function () { take(); set(lang, !done); });
  ctl.addEventListener('click', function () {
    if (state === 'done') return start();
    state = state === 'pause' ? 'play' : 'pause';
    show();
    run();
  });
  document.addEventListener('lang', show);
  if (still) state = 'done';
  else {
    ctl.hidden = false;
    show();
    new IntersectionObserver(function (es) {
      seen = es[es.length - 1].intersectionRatio >= 0.5;
      if (seen && state === 'wait') setTimeout(function () { if (seen && state === 'wait') start(); }, 400);
      run();
    }, { threshold: [0, 0.5, 0.75] }).observe(root);
    document.addEventListener('visibilitychange', function () { run(); });
  }
})();
