/* ==========================================================================
   ENDURO ESCAPE BOSNIA — BOOKING WIZARD
   5 steps · live price estimate · per-rider details · sends to Google Sheets
   (via Apps Script, see google-apps-script/) · "remember me" on this device.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('[data-booking]');
  if (!form) return;

  var C = window.EE_CONFIG || {};
  var EE = window.EE || {};
  var PK = C.PACKAGES || {};
  var X = C.EXTRAS || {};
  var CUR = C.CURRENCY || '€';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var animate = !!window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var started = Date.now();
  var PROFILE_KEY = 'ee_rider_profile';
  var I = window.EE_I18N || { lang: 'en', locale: 'en-GB', T: function (k) { return k; }, V: function (v) { return v; }, money: function (n) { return CUR + n; } };
  var T = I.T, V = I.V;

  function money(n) { return I.money(n); }
  function pname(id) { return T('pkg.' + id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseISO(s) { var p = (s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function nice(d) { return d ? d.toLocaleDateString(I.locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—'; }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }

  /* ---------------- State ---------------- */
  var params = new URLSearchParams(location.search);
  var S = {
    step: 1,
    pkg: PK[params.get('package')] ? params.get('package') : '4',
    bike: params.get('bike') === 'rental' ? 'rental' : (function () { try { return sessionStorage.getItem('ee_bike') === 'rental' ? 'rental' : 'own'; } catch (e) { return 'own'; } })(),
    arrival: '',
    flexible: false,
    count: 1,
    level: 'Intermediate',
    riders: [],
    transfer: false, airport: 'Sarajevo (SJJ)', transferPersons: 1,
    singleRooms: 0,
    lunch: false,
    vignette: true,
    activities: [],
    message: '', source: ''
  };

  function newRider() { return { name: '', email: '', phone: '', country: '', dob: '', level: S.level, bike: S.bike, helmet: '', boots: '', engine: 'No preference', bikeModel: '' }; }
  function syncRiders() {
    while (S.riders.length < S.count) S.riders.push(newRider());
    S.riders.length = S.count;
  }

  /* Returning rider */
  var profile = load(PROFILE_KEY, null);
  syncRiders();
  if (profile && profile.name) {
    Object.keys(profile).forEach(function (k) { if (k in S.riders[0] && profile[k]) S.riders[0][k] = profile[k]; });
    S.riders[0].bike = S.bike;
    var wb = $('[data-welcome]');
    $('[data-welcome-name]').textContent = profile.name.split(' ')[0];
    wb.classList.add('is-visible');
    $('[data-forget]').addEventListener('click', function () {
      try { localStorage.removeItem(PROFILE_KEY); } catch (e) { /* ignore */ }
      S.riders[0] = newRider();
      wb.classList.remove('is-visible');
      renderRiders();
      render();
    });
  }

  /* ---------------- Step 1: packages ---------------- */
  var pkgWrap = $('[data-pkg-choices]');
  pkgWrap.innerHTML = Object.keys(PK).map(function (id) {
    var p = PK[id];
    return '<label class="choice"><input type="radio" name="pkg" value="' + id + '"' + (id === S.pkg ? ' checked' : '') + '>' +
      '<span class="choice__box"><span class="choice__title">' + esc(pname(id)) + '</span>' +
      '<span class="choice__meta">' + T('nd', { n: p.nights, d: p.days }) + (p.restDay ? ' · ' + T('restday') : '') + '</span>' +
      '<span class="choice__price">' + T('ownbike') + ' <b>' + money(p.own) + '</b></span>' +
      '<span class="choice__price">' + T('rental') + ' <b>' + money(p.rental) + '</b></span></span><span class="choice__check"></span></label>';
  }).join('');
  $$('input[name="bike"]', form).forEach(function (r) { r.checked = r.value === S.bike; });

  /* ---------------- Step 2: dates ---------------- */
  var arrival = $('#b-arrival');
  var tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  arrival.min = iso(tomorrow);
  function departure() {
    var a = parseISO(S.arrival);
    if (!a) return null;
    var d = new Date(a); d.setDate(d.getDate() + PK[S.pkg].nights);
    return d;
  }
  function renderDeparture() {
    var out = $('[data-departure]');
    var d = departure();
    out.textContent = d ? nice(d) + ' · ' + T('nights', { n: PK[S.pkg].nights }) : T('choose.arrival');
  }

  /* ---------------- Steppers ---------------- */
  var limits = { count: [1, 12], transferPersons: [1, 12], singleRooms: [0, 12] };
  function stepperMax(key) {
    if (key === 'singleRooms' || key === 'transferPersons') return Math.max(limits[key][0], S.count);
    return limits[key][1];
  }
  function renderSteppers() {
    $$('[data-stepper]', form).forEach(function (st) { $('[data-out]', st).textContent = S[st.getAttribute('data-stepper')]; });
  }
  $$('[data-stepper]', form).forEach(function (st) {
    var key = st.getAttribute('data-stepper');
    st.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var v = S[key] + (b.hasAttribute('data-inc') ? 1 : -1);
      v = Math.max(limits[key][0], Math.min(stepperMax(key), v));
      if (v === S[key]) return;
      S[key] = v;
      if (key === 'count') {
        var before = S.riders.length;
        syncRiders();
        if (S.transferPersons > S.count || (S.transfer && S.transferPersons === before)) S.transferPersons = S.count;
        if (S.singleRooms > S.count) S.singleRooms = S.count;
        renderRiders();
      }
      renderSteppers();
      render();
      if (window.gsap && animate) gsap.fromTo($('[data-out]', st), { scale: 1.35, color: '#e1140a' }, { scale: 1, color: '#fff', duration: 0.45, ease: 'back.out(3)' });
    });
  });

  /* ---------------- Step 3: riders ---------------- */
  var ridersWrap = $('[data-riders]');
  var sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  var boots = []; for (var b = 39; b <= 47; b++) boots.push(String(b));
  var levels = ['Beginner', 'Intermediate', 'Hard Enduro'];

  function opts(list, sel, placeholder) {
    return (placeholder ? '<option value="">' + placeholder + '</option>' : '') + list.map(function (o) { return '<option value="' + esc(o) + '"' + (o === sel ? ' selected' : '') + '>' + esc(V(o)) + '</option>'; }).join('');
  }
  function riderHTML(r, i) {
    var lead = i === 0, id = 'r' + i + '-';
    var lvl = levels.indexOf(r.level) > -1 ? r.level : 'Intermediate';
    return '<div class="rider" data-rider="' + i + '">' +
      '<div class="rider__head"><p class="rider__title">' + T('rider', { n: i + 1 }) + (lead ? '<small>' + T('rider.lead') + '</small>' : '') + '</p></div>' +
      '<div class="rider__body"><div class="form-grid form-grid--2">' +
      '<div class="field"><label for="' + id + 'name">' + T('f.name') + ' <span class="req">*</span></label><input class="input" id="' + id + 'name" data-f="name" value="' + esc(r.name) + '" autocomplete="' + (lead ? 'name' : 'off') + '" required><span class="field__error">' + T('e.name') + '</span></div>' +
      '<div class="field"><label for="' + id + 'country">' + T('f.country') + '</label><input class="input" id="' + id + 'country" data-f="country" value="' + esc(r.country) + '" list="countries" autocomplete="' + (lead ? 'country-name' : 'off') + '"></div>' +
      (lead ?
        '<div class="field"><label for="' + id + 'email">' + T('f.email') + ' <span class="req">*</span></label><input class="input" type="email" id="' + id + 'email" data-f="email" value="' + esc(r.email) + '" autocomplete="email" required><span class="field__error">' + T('e.email') + '</span></div>' +
        '<div class="field"><label for="' + id + 'phone">' + T('f.phone') + ' <span class="req">*</span></label><input class="input" type="tel" id="' + id + 'phone" data-f="phone" value="' + esc(r.phone) + '" autocomplete="tel" placeholder="+49 …" required><span class="field__error">' + T('e.phone') + '</span></div>'
        : '') +
      '<div class="field"><label for="' + id + 'dob">' + T('f.dob') + '</label><input class="input" type="date" id="' + id + 'dob" data-f="dob" value="' + esc(r.dob) + '"></div>' +
      '<div class="field"><label for="' + id + 'level">' + T('f.level') + '</label><select class="select" id="' + id + 'level" data-f="level">' + opts(levels, lvl) + '</select></div>' +
      '</div>' +
      '<div><span class="bk-group__label" style="margin:6px 0 10px">' + T('f.moto') + '</span><div class="choices choices--2">' +
      '<label class="choice choice--sm"><input type="radio" name="bike-' + i + '" value="own" data-f="bike"' + (r.bike === 'own' ? ' checked' : '') + '><span class="choice__box"><span class="choice__title">' + T('own.moto') + '</span></span><span class="choice__check"></span></label>' +
      '<label class="choice choice--sm"><input type="radio" name="bike-' + i + '" value="rental" data-f="bike"' + (r.bike === 'rental' ? ' checked' : '') + '><span class="choice__box"><span class="choice__title">' + T('rent.moto') + '</span></span><span class="choice__check"></span></label>' +
      '</div></div>' +
      '<div class="form-grid form-grid--2" data-show="rental"' + (r.bike === 'rental' ? '' : ' hidden') + '>' +
      '<div class="field"><label for="' + id + 'helmet">' + T('f.helmet') + ' <span class="req">*</span></label><select class="select" id="' + id + 'helmet" data-f="helmet" required>' + opts(sizes, r.helmet, T('choose.size')) + '</select><span class="field__error">' + T('e.helmet') + '</span></div>' +
      '<div class="field"><label for="' + id + 'boots">' + T('f.boots') + ' <span class="req">*</span></label><select class="select" id="' + id + 'boots" data-f="boots" required>' + opts(boots, r.boots, T('choose.size')) + '</select><span class="field__error">' + T('e.boots') + '</span></div>' +
      '<div class="field field--full"><label for="' + id + 'engine">' + T('f.engine') + '</label><select class="select" id="' + id + 'engine" data-f="engine">' + opts(['No preference', '2-stroke', '4-stroke'], r.engine) + '</select><span class="inline-help">' + T('engine.help') + '</span></div>' +
      '</div>' +
      '<div class="form-grid" data-show="own"' + (r.bike === 'own' ? '' : ' hidden') + '>' +
      '<div class="field"><label for="' + id + 'model">' + esc(T('f.model')) + '</label><input class="input" id="' + id + 'model" data-f="bikeModel" value="' + esc(r.bikeModel) + '" placeholder="' + esc(T('model.ph')) + '"></div>' +
      '</div>' +
      '</div></div>';
  }
  function renderRiders() {
    ridersWrap.innerHTML = S.riders.map(riderHTML).join('');
  }
  function onRiderInput(e) {
    var el = e.target, f = el.getAttribute('data-f');
    if (!f) return;
    var box = el.closest('[data-rider]'), i = +box.getAttribute('data-rider');
    S.riders[i][f] = el.value;
    var w = el.closest('.field'); if (w) w.classList.remove('has-error');
    if (f === 'bike') {
      $('[data-show="rental"]', box).hidden = el.value !== 'rental';
      $('[data-show="own"]', box).hidden = el.value !== 'own';
      render();
    }
  }
  ridersWrap.addEventListener('input', onRiderInput);
  ridersWrap.addEventListener('change', onRiderInput);

  /* ---------------- Generic form inputs ---------------- */
  form.addEventListener('change', function (e) {
    var el = e.target;
    if (el.closest('[data-riders]')) return;
    var w = el.closest('.field, .toggle'); if (w) w.classList.remove('has-error');
    switch (el.name) {
      case 'pkg': S.pkg = el.value; renderDeparture(); break;
      case 'bike':
        S.bike = el.value;
        S.riders.forEach(function (r) { r.bike = S.bike; });
        renderRiders();
        break;
      case 'arrival': S.arrival = el.value; renderDeparture(); break;
      case 'flexible': S.flexible = el.checked; break;
      case 'level':
        S.riders.forEach(function (r) { if (!r.name) r.level = el.value === 'Mixed' ? 'Intermediate' : el.value; });
        S.level = el.value; renderRiders(); break;
      case 'transfer':
        S.transfer = el.checked;
        $('[data-transfer-opts]').hidden = !el.checked;
        if (el.checked) S.transferPersons = S.count;
        renderSteppers(); break;
      case 'airport': S.airport = el.value; break;
      case 'lunch': S.lunch = el.checked; break;
      case 'vignette': S.vignette = el.checked; break;
      case 'activities': S.activities = $$('input[name="activities"]:checked', form).map(function (c) { return c.value; }); break;
      case 'source': S.source = el.value; break;
    }
    render();
  });
  form.addEventListener('input', function (e) {
    if (e.target.name === 'message') S.message = e.target.value;
    if (e.target.name === 'arrival') { S.arrival = e.target.value; renderDeparture(); render(); }
  });

  /* ---------------- Price calculation ---------------- */
  function calc() {
    var p = PK[S.pkg], lines = [], total = 0;
    var own = S.riders.filter(function (r) { return r.bike === 'own'; }).length;
    var rent = S.riders.length - own;
    function add(label, qty, unit) { if (qty > 0) { lines.push({ label: label, qty: qty, unit: unit, total: qty * unit }); total += qty * unit; } }
    add(T('l.own', { p: pname(S.pkg) }), own, p.own);
    add(T('l.rent', { p: pname(S.pkg) }), rent, p.rental);
    if (S.transfer) add(T('l.transfer'), S.transferPersons, X.airportTransfer);
    add(T('l.single', { n: p.nights }), S.singleRooms, X.singleRoomPerNight * p.nights);
    if (S.lunch) add(T('l.lunch', { n: p.ridingDays }), S.riders.length, X.lunchPerDay * p.ridingDays);
    if (S.vignette) add(T('l.vignette'), own, X.forestVignette);
    return { lines: lines, total: total, own: own, rent: rent };
  }

  var lastTotal = 0;
  function render() {
    var p = PK[S.pkg], c = calc(), d = departure();
    var vb = $('[data-vignette-box]'); if (vb) vb.hidden = c.own === 0;
    var html =
      '<div class="sum-row"><span>' + T('s.package') + '</span><b>' + esc(pname(S.pkg)) + '</b></div>' +
      '<div class="sum-row"><span>' + T('s.stay') + '</span><b>' + T('nd', { n: p.nights, d: p.days }) + '</b></div>' +
      '<div class="sum-row"><span>' + T('s.dates') + '</span><b>' + (S.arrival ? nice(parseISO(S.arrival)) + '<br>→ ' + nice(d) : '—') + (S.flexible ? '<br><small style="color:var(--c-grey)">' + T('s.flex') + '</small>' : '') + '</b></div>' +
      '<div class="sum-row"><span>' + T('s.riders') + '</span><b>' + S.count + ' ' + (c.own && c.rent ? T('s.mixed', { o: c.own, r: c.rent }) : c.rent ? T('s.allrent') : T('s.allown')) + '</b></div>';
    c.lines.forEach(function (l) {
      html += '<div class="sum-row sum-row--muted"><span>' + esc(l.label) + '<br><small>' + l.qty + ' × ' + money(l.unit) + '</small></span><b>' + money(l.total) + '</b></div>';
    });
    html += '<div class="sum-total"><span>' + T('s.total') + '</span><b data-total>' + money(lastTotal) + '</b></div>';
    $('[data-summary]').innerHTML = html;
    var tEl = $('[data-total]');
    if (animate && lastTotal !== c.total) {
      var o = { v: lastTotal };
      gsap.to(o, { v: c.total, duration: 0.7, ease: 'power3.out', onUpdate: function () { tEl.textContent = money(Math.round(o.v)); } });
    } else tEl.textContent = money(c.total);
    lastTotal = c.total;
    if (barTotal) {
      barTotal.textContent = money(c.total);
      barMeta.textContent = pname(S.pkg) + ' · ' + (S.count === 1 ? T('bar.rider1') : T('bar.riders', { n: S.count }));
    }
  }

  /* Mobile price bar: shows the live total until the full summary is on screen */
  var bar = $('[data-bk-bar]'), barTotal = $('[data-bar-total]'), barMeta = $('[data-bar-meta]');
  var summaryEl = $('.bk-summary');
  var barMQ = window.matchMedia('(max-width: 1079px)');
  var barTick = false;
  function updateBar() {
    barTick = false;
    if (!bar) return;
    var sr = summaryEl.getBoundingClientRect();
    var fr = form.getBoundingClientRect();
    var show = barMQ.matches && !form.hidden && fr.top < window.innerHeight * 0.85 && sr.top > window.innerHeight - 60;
    bar.classList.toggle('is-visible', show);
    document.body.classList.toggle('has-bk-bar', show);
  }
  function queueBar() { if (!barTick) { barTick = true; requestAnimationFrame(updateBar); } }
  if (bar) {
    window.addEventListener('scroll', queueBar, { passive: true });
    window.addEventListener('resize', queueBar);
    $('[data-bar-details]').addEventListener('click', function () {
      if (window.EE.scrollTo) window.EE.scrollTo(summaryEl, -90);
      else window.scrollTo({ top: summaryEl.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    });
    setTimeout(updateBar, 400);
  }

  /* ---------------- Steps ---------------- */
  var panels = $$('[data-step]', form);
  var stepItems = $$('[data-steps] li');
  var btnPrev = $('[data-prev]', form), btnNext = $('[data-next]', form), btnSubmit = $('[data-submit]', form);
  var errBox = $('[data-error]', form);

  function stepValid(n) {
    errBox.classList.remove('is-visible');
    var panel = $('[data-step="' + n + '"]', form);
    if (!window.EE.validate(panel)) {
      errBox.textContent = T('err.fields');
      errBox.classList.add('is-visible');
      return false;
    }
    return true;
  }
  function goTo(n) {
    S.step = n;
    panels.forEach(function (p) { p.hidden = +p.getAttribute('data-step') !== n; });
    stepItems.forEach(function (li, i) { li.classList.toggle('is-active', i + 1 === n); li.classList.toggle('is-done', i + 1 < n); });
    var stepNow = $('[data-step-now]'), stepLabel = $('span', stepItems[n - 1]);
    if (stepNow && stepLabel) stepNow.innerHTML = '<b>' + T('step.of', { n: n }) + '</b> · ' + esc(stepLabel.lastChild.textContent.trim());
    btnPrev.hidden = n === 1;
    btnNext.hidden = n === 5;
    btnSubmit.hidden = n !== 5;
    errBox.classList.remove('is-visible');
    if (n === 5) renderReview();
    var panel = $('[data-step="' + n + '"]', form);
    if (animate) gsap.fromTo(panel, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out' });
    var top = $('[data-steps]').getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
    if (window.EE.refresh) window.EE.refresh();
  }
  btnNext.addEventListener('click', function () { if (stepValid(S.step)) goTo(S.step + 1); });
  btnPrev.addEventListener('click', function () { goTo(S.step - 1); });

  /* ---------------- Review ---------------- */
  function renderReview() {
    var p = PK[S.pkg], c = calc(), d = departure();
    function block(title, step, rows) {
      return '<div class="review__block"><h3>' + title + '<button type="button" data-edit="' + step + '">' + T('r.edit') + '</button></h3><dl>' +
        rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1] || '—') + '</dd>'; }).join('') + '</dl></div>';
    }
    var html = block(T('r.pkgdates'), 1, [
      [T('s.package'), pname(S.pkg) + ' (' + T('nd', { n: p.nights, d: p.days }) + ')'],
      [T('r.arrival'), nice(parseISO(S.arrival)) + (S.flexible ? ' ' + T('r.flex') : '')],
      [T('r.departure'), nice(d)],
      [T('s.riders'), c.rent ? T('r.ridersMixed', { n: S.count, o: c.own, r: c.rent }) : T('r.ridersOwn', { n: S.count })],
      [T('r.group'), V(S.level)]
    ]);
    S.riders.forEach(function (r, i) {
      var rows = [[T('r.name'), r.name], [T('f.country'), r.country], [T('r.level'), V(r.level)], [T('f.moto'), r.bike === 'rental' ? T('r.rentVal', { h: r.helmet, b: r.boots, e: V(r.engine) }) : T('r.ownVal') + (r.bikeModel ? ' · ' + r.bikeModel : '')]];
      if (i === 0) { rows.splice(1, 0, [T('f.email'), r.email], [T('f.phone'), r.phone]); }
      html += block(T('rider', { n: i + 1 }) + (i === 0 ? T('r.lead') : ''), 3, rows);
    });
    html += block(T('r.extras'), 4, [
      [T('r.transfer'), S.transfer ? S.airport + ' · ' + T('r.persons', { n: S.transferPersons }) : T('no')],
      [T('r.singles'), S.singleRooms ? String(S.singleRooms) : T('none')],
      [T('r.lunch'), S.lunch ? T('r.lunchYes') : T('r.lunchNo')],
      [T('r.vignette'), c.own ? (S.vignette ? T('r.vigUs') : T('r.vigSelf')) : T('r.vigIncl')],
      [T('r.activities'), S.activities.map(V).join(', ') || '—'],
      [T('r.message'), S.message]
    ]);
    html += '<div class="review__block" style="border-color:var(--c-red)"><h3>' + T('s.total') + '</h3><p style="font:400 2.6rem/1 var(--f-display)">' + money(c.total) + '</p><p class="inline-help" style="margin-top:8px">' + T('r.note') + '</p></div>';
    $('[data-review]').innerHTML = html;
  }
  $('[data-review]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-edit]');
    if (b) goTo(+b.getAttribute('data-edit'));
  });

  /* ---------------- Submit ---------------- */
  function makeRef() {
    var d = new Date(), chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
    for (var i = 0; i < 4; i++) r += chars[Math.floor(Math.random() * chars.length)];
    return 'EE-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + r;
  }
  function waText(ref, c) {
    var p = PK[S.pkg], lead = S.riders[0];
    var lines = [
      T('wa.hi', { v: ref }),
      T('wa.package', { v: pname(S.pkg) + ' (' + T('nights', { n: p.nights }) + ')' }),
      T('wa.arrival', { v: nice(parseISO(S.arrival)) + (S.flexible ? ' ' + T('r.flex') : '') }),
      T('wa.riders', { n: S.count, o: c.own, r: c.rent, l: V(S.level) }),
      T('wa.lead', { v: lead.name + ', ' + lead.email + ', ' + lead.phone })
    ];
    if (S.transfer) lines.push(T('wa.transfer', { v: S.airport + ' × ' + S.transferPersons }));
    if (S.singleRooms) lines.push(T('wa.single', { v: S.singleRooms }));
    lines.push(T('wa.total', { v: money(c.total) }));
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (S.step !== 5) { btnNext.click(); return; }
    if (!stepValid(5)) return;
    if (form.website.value || Date.now() - started < 4000) return; // bots

    var c = calc(), ref = makeRef(), lead = S.riders[0], p = PK[S.pkg], d = departure();
    var payload = {
      type: 'booking',
      ref: ref,
      submittedAt: new Date().toISOString(),
      lang: I.lang,
      page: location.href,
      package: { id: p.id, name: p.name, ridingDays: p.ridingDays, nights: p.nights, days: p.days },
      arrival: S.arrival,
      departure: d ? iso(d) : '',
      flexible: S.flexible,
      groupLevel: S.level,
      riders: S.riders,
      ownBikes: c.own,
      rentalBikes: c.rent,
      extras: {
        transfer: S.transfer, airport: S.transfer ? S.airport : '', transferPersons: S.transfer ? S.transferPersons : 0,
        singleRooms: S.singleRooms, lunch: S.lunch, vignettes: S.vignette ? c.own : 0, activities: S.activities
      },
      message: S.message,
      source: S.source,
      newsletter: form.newsletter.checked,
      estimate: { lines: c.lines, total: c.total, currency: 'EUR' }
    };

    btnSubmit.disabled = true;
    btnSubmit.firstChild.textContent = T('sending');

    window.EE.send(payload).then(function (res) {
      if (form.remember.checked) {
        try {
          localStorage.setItem(PROFILE_KEY, JSON.stringify({ name: lead.name, email: lead.email, phone: lead.phone, country: lead.country, dob: lead.dob, level: lead.level, helmet: lead.helmet, boots: lead.boots, engine: lead.engine, bikeModel: lead.bikeModel }));
        } catch (err) { /* ignore */ }
      }
      var ok = $('[data-success]');
      $('[data-success-name]').textContent = lead.name.split(' ')[0];
      $('[data-ref]').textContent = ref;
      $('[data-wa-copy]').href = 'https://wa.me/' + ((C.CONTACT && C.CONTACT.whatsapp) || '') + '?text=' + encodeURIComponent(waText(ref, c));
      $('[data-demo]').hidden = !res.demo;
      form.hidden = true;
      $('[data-steps]').hidden = true;
      ok.hidden = false;
      // packing checklist: only the items this group needs (own bikes, rentals or both)
      var cl = $('[data-bk-checklist]');
      if (cl) {
        cl.toggleAttribute('data-own', c.own > 0);
        cl.toggleAttribute('data-rental', c.rent > 0);
        if (window.EE.updateChecklist) window.EE.updateChecklist();
      }
      updateBar();
      if (animate) gsap.from(ok.children, { y: 30, opacity: 0, stagger: 0.07, duration: 0.8, ease: 'expo.out' });
      window.scrollTo({ top: ok.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
    }).catch(function () {
      btnSubmit.disabled = false;
      btnSubmit.firstChild.textContent = T('send');
      errBox.innerHTML = esc(T('send.err')).replace('{link}', '<a href="https://wa.me/' + esc((C.CONTACT && C.CONTACT.whatsapp) || '') + '?text=' + encodeURIComponent(waText(ref, c)) + '" target="_blank" rel="noopener" style="text-decoration:underline">' + esc(T('send.errLink')) + '</a>');
      errBox.classList.add('is-visible');
    });
  });

  /* ---------------- Init ---------------- */
  renderRiders();
  renderSteppers();
  renderDeparture();
  render();
})();
