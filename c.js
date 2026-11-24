// Driver pages (no app, no login): ?t=<trip token> → "picked up" / "arrived"; ?d=<driver token> → end-of-day odometer.
// https://anclujlajcxwwrewouny.supabase.co / sb_publishable_69ueqSZ7stTxZYcrm3tB9w_hljyuiuZ (public publishable key) are filled in by scripts/deploy-web.mjs.
(function () {
  var URL_ = 'https://anclujlajcxwwrewouny.supabase.co', KEY = 'sb_publishable_69ueqSZ7stTxZYcrm3tB9w_hljyuiuZ';
  var q = new URLSearchParams(location.search);
  var token = q.get('t') || '', dtoken = q.get('d') || '', ftoken = q.get('f') || '';
  var L = {
    ar: { dir: 'rtl', title: 'المشوار', from: 'من', to: 'إلى', pick: 'استلمت الراكب', picked: 'تم ✓ — الراكب معك. اضغط «وصلت» عند الوصول.', btn: 'وصلت ✓', done: 'تم ✓', doneSub: 'وصلت رسالة «وصل بسلامة» للعائلة. شكراً!', already: 'هذا المشوار مؤكَّد من قبل ✓', notToday: 'هذا المشوار ليس اليوم.', bad: 'الرابط غير صحيح أو انتهى.', net: 'تعذّر الاتصال — حاول مرة ثانية.',
      odoTitle: 'قراءة عداد السيارة', odoHint: 'اكتب الرقم الظاهر في عداد الكيلومترات الآن.', odoLast: 'آخر قراءة', odoBtn: 'إرسال', odoDone: 'تم إرسال القراءة ✓ شكراً!', odoLow: 'الرقم أقل من آخر قراءة — تأكد منه.', odoHigh: 'الرقم كبير جداً — تأكد منه.', odoSoon: 'تم إرسال قراءة قبل قليل. أرسلها آخر اليوم.' },
    en: { dir: 'ltr', title: 'Trip', from: 'From', to: 'To', pick: 'Passenger picked up', picked: 'Done ✓ — passenger on board. Tap “Arrived” on arrival.', btn: 'Arrived ✓', done: 'Done ✓', doneSub: 'The family got the “arrived safely” message. Thank you!', already: 'This trip is already confirmed ✓', notToday: 'This trip is not today.', bad: 'This link is not valid or has expired.', net: 'Could not connect — please try again.',
      odoTitle: 'Car odometer', odoHint: 'Type the number shown on the odometer now.', odoLast: 'Last reading', odoBtn: 'Send', odoDone: 'Reading sent ✓ Thank you!', odoLow: 'Lower than the last reading — please check.', odoHigh: 'That number is too high — please check.', odoSoon: 'A reading was sent a moment ago. Send it at the end of the day.' },
    ur: { dir: 'rtl', title: 'سواری', from: 'سے', to: 'تک', pick: 'سواری بٹھا لی', picked: 'ہو گیا ✓ — سواری ساتھ ہے۔ پہنچ کر «پہنچ گیا» دبائیں۔', btn: 'پہنچ گیا ✓', done: 'ہو گیا ✓', doneSub: 'گھر والوں کو «بخیریت پہنچ گئے» کا پیغام مل گیا۔ شکریہ!', already: 'یہ سواری پہلے ہی تصدیق شدہ ہے ✓', notToday: 'یہ سواری آج کی نہیں ہے۔', bad: 'یہ لنک درست نہیں یا ختم ہو گیا ہے۔', net: 'رابطہ نہیں ہو سکا — دوبارہ کوشش کریں۔',
      odoTitle: 'گاڑی کا میٹر', odoHint: 'میٹر پر اس وقت جو نمبر ہے وہ لکھیں۔', odoLast: 'آخری ریڈنگ', odoBtn: 'بھیجیں', odoDone: 'ریڈنگ بھیج دی ✓ شکریہ!', odoLow: 'نمبر پچھلی ریڈنگ سے کم ہے — چیک کریں۔', odoHigh: 'نمبر بہت زیادہ ہے — چیک کریں۔', odoSoon: 'ابھی ریڈنگ بھیجی گئی ہے۔ دن کے آخر میں بھیجیں۔' },
    hi: { dir: 'ltr', title: 'सवारी', from: 'से', to: 'तक', pick: 'सवारी बैठा ली', picked: 'हो गया ✓ — सवारी साथ है। पहुँचकर «पहुँच गया» दबाएँ।', btn: 'पहुँच गया ✓', done: 'हो गया ✓', doneSub: 'परिवार को «सुरक्षित पहुँचे» संदेश मिल गया। धन्यवाद!', already: 'यह सवारी पहले ही पुष्टि हो चुकी है ✓', notToday: 'यह सवारी आज की नहीं है।', bad: 'यह लिंक सही नहीं है या समाप्त हो गया है।', net: 'कनेक्ट नहीं हो सका — फिर से कोशिश करें।',
      odoTitle: 'गाड़ी का मीटर', odoHint: 'मीटर पर अभी जो नंबर है वह लिखें।', odoLast: 'पिछली रीडिंग', odoBtn: 'भेजें', odoDone: 'रीडिंग भेज दी ✓ धन्यवाद!', odoLow: 'नंबर पिछली रीडिंग से कम है — जाँच लें।', odoHigh: 'नंबर बहुत ज़्यादा है — जाँच लें।', odoSoon: 'अभी रीडिंग भेजी गई है। दिन के अंत में भेजें।' },
    bn: { dir: 'ltr', title: 'রাইড', from: 'থেকে', to: 'পর্যন্ত', pick: 'যাত্রী তুলেছি', picked: 'হয়ে গেছে ✓ — যাত্রী সাথে আছে। পৌঁছে «পৌঁছেছি» চাপুন।', btn: 'পৌঁছেছি ✓', done: 'হয়ে গেছে ✓', doneSub: 'পরিবার «নিরাপদে পৌঁছেছে» বার্তা পেয়েছে। ধন্যবাদ!', already: 'এই রাইড আগেই নিশ্চিত হয়েছে ✓', notToday: 'এই রাইড আজকের নয়।', bad: 'লিংকটি সঠিক নয় বা মেয়াদ শেষ।', net: 'সংযোগ হয়নি — আবার চেষ্টা করুন।',
      odoTitle: 'গাড়ির মিটার', odoHint: 'মিটারে এখন যে নম্বর আছে তা লিখুন।', odoLast: 'শেষ রিডিং', odoBtn: 'পাঠান', odoDone: 'রিডিং পাঠানো হয়েছে ✓ ধন্যবাদ!', odoLow: 'নম্বরটি শেষ রিডিংয়ের চেয়ে কম — যাচাই করুন।', odoHigh: 'নম্বরটি অনেক বেশি — যাচাই করুন।', odoSoon: 'এইমাত্র রিডিং পাঠানো হয়েছে। দিনের শেষে পাঠান।' }
  };
  var t = L[q.get('l')] || L.ar;
  document.documentElement.dir = t.dir;
  var card = document.getElementById('card');
  var UUID = /^[0-9a-f-]{36}$/i;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rpc(fn, body) {
    return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function show(html) { card.innerHTML = '<div class="logo">س</div>' + html; }
  function fail() { show('<h1 class="err">' + t.net + '</h1>'); }
  function result(code) {
    if (code === 'ok') show('<div class="ok">✓</div><h1>' + t.done + '</h1><p class="muted">' + t.doneSub + '</p>');
    else if (code === 'already') show('<h1>' + t.already + '</h1>');
    else if (code === 'not-today') show('<h1>' + t.notToday + '</h1>');
    else show('<h1 class="err">' + t.bad + '</h1>');
  }

  // Family request link (?f=): anyone in the family requests a trip, no app, no account
  if (ftoken) {
    var en = q.get('l') === 'en';
    var F = en
      ? { dir: 'ltr', title: 'Request a trip', fam: 'with the driver of', name: 'Your name', pick: 'From', pickPh: 'Home', drop: 'To', dropPh: 'e.g. Al Malqa school', when: 'When', today: 'Today', tmr: 'Tomorrow', time: 'Time', send: 'Send request', done: 'Request sent ✓', doneSub: 'The family owner will approve it and the driver will get the schedule.', again: 'Request another trip', err: 'Please fill in your name, destination and time.', many: 'Too many requests today. Please call the family owner.' }
      : { dir: 'rtl', title: 'اطلب مشوار', fam: 'مع سائق', name: 'اسمك', pick: 'من', pickPh: 'المنزل', drop: 'إلى', dropPh: 'مثال: مدرسة حي الملقا', when: 'متى', today: 'اليوم', tmr: 'بكرة', time: 'الوقت', send: 'أرسل الطلب', done: 'تم إرسال الطلب ✓', doneSub: 'يوافق عليه صاحب الشبكة ويوصل للسائق في جدوله.', again: 'اطلب مشوار آخر', err: 'اكتب اسمك والوجهة والوقت.', many: 'طلبات كثيرة اليوم — تواصل مع صاحب الشبكة.' };
    document.documentElement.dir = F.dir;
    if (!UUID.test(ftoken)) return result('bad');
    var field = 'width:100%;height:52px;border-radius:14px;border:1.5px solid #E6E0D5;font-size:17px;padding:0 14px;margin:6px 0 12px;font-family:inherit;background:#fff';
    var label = 'display:block;text-align:start;font-size:13px;color:#5A6577;font-weight:600';
    var saved = ''; try { saved = localStorage.getItem('sawagi.name') || ''; } catch (e) {}
    function form(family) {
      document.title = 'سواقي — ' + F.title;
      show('<h1>' + F.title + '</h1><p class="muted" style="margin-bottom:14px">' + F.fam + ' ' + esc(family) + '</p>' +
        '<label style="' + label + '">' + F.name + '</label><input id="nm" style="' + field + '" value="' + esc(saved) + '">' +
        '<label style="' + label + '">' + F.pick + '</label><input id="pk" style="' + field + '" placeholder="' + F.pickPh + '">' +
        '<label style="' + label + '">' + F.drop + '</label><input id="dp" style="' + field + '" placeholder="' + F.dropPh + '">' +
        '<label style="' + label + '">' + F.when + '</label><div style="display:flex;gap:8px;margin:6px 0 12px">' +
        '<select id="dy" style="' + field + ';margin:0;flex:1"><option value="0">' + F.today + '</option><option value="1">' + F.tmr + '</option></select>' +
        '<input id="tm" type="time" value="07:00" style="' + field + ';margin:0;flex:1;direction:ltr"></div>' +
        '<p class="muted err" id="msg" style="min-height:22px;margin-bottom:8px"></p><button id="go" style="background:#0B62FE">' + F.send + '</button>');
      document.getElementById('go').onclick = function () {
        var nm = document.getElementById('nm').value.trim(), dp = document.getElementById('dp').value.trim();
        var tm = document.getElementById('tm').value, dy = Number(document.getElementById('dy').value);
        if (!nm || dp.length < 2 || !tm) { document.getElementById('msg').textContent = F.err; return; }
        var at = new Date(); at.setDate(at.getDate() + dy);
        at.setHours(Number(tm.split(':')[0]), Number(tm.split(':')[1]), 0, 0);
        try { localStorage.setItem('sawagi.name', nm); } catch (e) {}
        saved = nm;
        var b = this; b.disabled = true;
        rpc('family_request', { p_token: ftoken, p_name: nm, p_pickup: document.getElementById('pk').value.trim(), p_drop: dp, p_at: at.toISOString() }).then(function (r) {
          if (r === 'ok') {
            show('<div class="ok">✓</div><h1>' + F.done + '</h1><p class="muted" style="margin-bottom:16px">' + F.doneSub + '</p><button id="again" style="background:#0B62FE">' + F.again + '</button>');
            document.getElementById('again').onclick = function () { form(family); };
            return;
          }
          b.disabled = false;
          document.getElementById('msg').textContent = r === 'too-many' ? F.many : r === 'not-found' ? t.bad : F.err;
        }).catch(function () { b.disabled = false; document.getElementById('msg').textContent = t.net; });
      };
    }
    rpc('family_info', { p_token: ftoken }).then(function (info) {
      if (!info) return result('bad');
      form(info.family || '');
    }).catch(fail);
    return;
  }

  // Driver "today" page (?d=): today's trips + end-of-day odometer
  if (dtoken) {
    if (!UUID.test(dtoken)) return result('bad');
    document.title = 'سواقي — ' + t.odoTitle;
    var TT = { ar: ['مشاوير اليوم', 'لا مشاوير اليوم'], en: ["Today's trips", 'No trips today'], ur: ['آج کی سواریاں', 'آج کوئی سواری نہیں'], hi: ['आज की सवारियाँ', 'आज कोई सवारी नहीं'], bn: ['আজকের রাইড', 'আজ কোনো রাইড নেই'] }[q.get('l')] || ['مشاوير اليوم', 'لا مشاوير اليوم'];
    var lang = q.get('l') || 'ar';
    Promise.all([rpc('driver_day', { p_token: dtoken }), rpc('driver_today', { p_token: dtoken }).catch(function () { return []; })]).then(function (res) {
      var d = res[0], trips = res[1] || [];
      if (!d) return result('bad');
      var list = '<h1 style="font-size:19px;text-align:start">' + TT[0] + '</h1>' + (trips.length ? trips.map(function (x) {
        var tm = x.at ? new Date(x.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
        var doneMark = x.status === 'completed' ? ' ✓' : '';
        return '<a href="c.html?t=' + esc(x.t) + '&l=' + esc(lang) + '" style="display:block;text-decoration:none;color:inherit"><div class="trip" style="margin:8px 0"><b>' + esc(tm) + (x.who ? ' · ' + esc(x.who) : '') + doneMark + '</b>' + esc(x.pickup) + ' ← ' + esc(x.drop) + '</div></a>';
      }).join('') : '<p class="muted" style="margin:8px 0 16px">' + TT[1] + '</p>') + '<div style="height:1px;background:#E6E0D5;margin:18px 0"></div>';
      show(list + '<h1>' + t.odoTitle + '</h1><p class="muted">' + t.odoHint + '</p>' +
        (d.last_km ? '<div class="trip"><b>' + t.odoLast + '</b>' + esc(Number(d.last_km).toLocaleString('en-US')) + ' km</div>' : '<div style="height:16px"></div>') +
        '<input id="km" inputmode="numeric" placeholder="42850" style="width:100%;height:60px;border-radius:16px;border:2px solid #E6E0D5;font-size:28px;font-weight:800;text-align:center;margin-bottom:10px;direction:ltr">' +
        '<p class="muted err" id="msg" style="min-height:22px;margin-bottom:8px"></p><button id="go" style="background:#0B62FE">' + t.odoBtn + '</button>');
      document.getElementById('go').onclick = function () {
        var raw = (document.getElementById('km').value || '')
          .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
          .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); })
          .replace(/[^0-9]/g, '');
        if (!raw) return;
        var b = this; b.disabled = true;
        rpc('driver_odometer', { p_token: dtoken, p_km: Number(raw) }).then(function (r) {
          if (r === 'ok') return show('<div class="ok">✓</div><h1>' + t.odoDone + '</h1>');
          b.disabled = false;
          document.getElementById('msg').textContent = r === 'too-low' ? t.odoLow : r === 'too-high' ? t.odoHigh : r === 'too-soon' ? t.odoSoon : t.bad;
        }).catch(function () { b.disabled = false; document.getElementById('msg').textContent = t.net; });
      };
    }).catch(fail);
    return;
  }

  // One trip (?t=): "picked up", then "arrived"
  if (!UUID.test(token)) return result('bad');
  document.title = 'سواقي — ' + t.title;
  rpc('driver_trip', { p_token: token }).then(function (trip) {
    if (!trip) return result('bad');
    if (trip.status === 'completed') return result('already');
    var when = trip.at ? new Date(trip.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
    var picked = Number(trip.step || 0) >= 2;
    show('<h1>' + t.title + (trip.passenger ? ' · ' + esc(trip.passenger) : '') + (when ? ' · ' + esc(when) : '') + '</h1>' +
      '<div class="trip"><b>' + t.from + '</b>' + esc(trip.pickup) + '<br><b>' + t.to + '</b>' + esc(trip.drop) + '</div>' +
      (picked ? '<p class="muted" style="margin-bottom:12px">' + t.picked + '</p>' : '<button id="pick" style="background:#0B62FE;margin-bottom:12px">' + t.pick + '</button>') +
      '<button id="go">' + t.btn + '</button>');
    var pb = document.getElementById('pick');
    if (pb) pb.onclick = function () {
      pb.disabled = true;
      rpc('driver_pickup', { p_token: token }).then(function (r) {
        if (r !== 'ok') return result(r);
        pb.outerHTML = '<p class="muted" style="margin-bottom:12px">' + t.picked + '</p>';
      }).catch(fail);
    };
    document.getElementById('go').onclick = function () {
      this.disabled = true;
      rpc('driver_confirm', { p_token: token }).then(result).catch(fail);
    };
  }).catch(fail);
})();
