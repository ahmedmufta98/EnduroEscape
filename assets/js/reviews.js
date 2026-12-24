/* ==========================================================================
   ENDURO ESCAPE BOSNIA — guest reviews on the home page (EN, DE and BS)
   Guests write their review in the form here ("Write a review"). It lands in
   the "Recenzije" tab of the Google Sheet and reaches the website only once it
   is ticked "Objavi" there: tools/reviews.py then copies the ticked ones into
   the list below. One entry shows on all three home pages:
     name    as the guest wrote it            from    town / country (optional)
     date    month of the tour, '2026-09'     tour    riding days (optional)
     stars   1–5 (optional)                   source  'site', 'google', 'facebook', 'instagram' or 'whatsapp'
     lang    the language the guest wrote in: 'en', 'de' or 'bs'
     text    { de: 'the guest's own words', en: 'translation', bs: 'translation' }
   ========================================================================== */
/* reviews:start (written by tools/reviews.py from the "Recenzije" tab, rows ticked "Objavi") */
window.EE_REVIEWS = [
];
/* reviews:end */

/* Design preview: only on this computer (127.0.0.1), with ?primjeri in the address. */
window.EE_REVIEWS_PREVIEW = [
  { name: 'Ime P.', from: 'Grad · DE', date: '2026-09', tour: 3, stars: 5, source: 'google', lang: 'bs',
    text: { bs: 'Ovdje ide kratka recenzija gosta, tačno njegovim riječima.' } },
  { name: 'Ime P.', from: 'Grad · AT', date: '2026-08', tour: 4, stars: 5, source: 'site', lang: 'bs',
    text: { bs: 'Recenzija poslana preko formulara na stranici. Kad je Zaim ili Hari označe u tabeli, pojavi se ovdje sa zvjezdicama koje je gost dao.' } },
  { name: 'Ime P.', from: 'Grad · CH', date: '2026-07', tour: 5, source: 'whatsapp', lang: 'bs',
    text: { bs: 'Duga recenzija pokazuje šta se desi s puno teksta. Nakon sedam redova tekst se lijepo presiječe i pojavi se dugme „Pročitaj više“. Klik otvori cijelu recenziju, drugi klik je opet skrati.\nNovi red u tekstu ostaje novi red, pa gost može pisati u pasusima, kao u poruci.\nRecenzije s WhatsAppa i Instagrama obično nemaju zvjezdice, pa ih ni ova kartica nema. Prosjek gore računa se samo od recenzija koje imaju zvjezdice.' } },
  { name: 'Ime P.', from: 'Grad · DE', date: '2026-06', tour: 3, stars: 5, source: 'site', lang: 'de',
    text: { de: 'Beispiel: So steht der Originaltext eines Gastes auf Deutsch, auf der deutschen Seite ohne Übersetzung.', en: 'Example: a German review translated into English. The button below switches to the original.', bs: 'Primjer: njemačka recenzija prevedena na bosanski. Dugme ispod prebaci na original.' } },
  { name: 'Ime P.', from: 'Grad · NL', date: '2026-05', tour: 4, source: 'instagram', lang: 'bs',
    text: { bs: 'Recenzija s Instagrama. Ikonica dolje desno pokazuje odakle je recenzija.' } },
  { name: 'Ime P.', from: 'Grad · SI', date: '2026-09', tour: 5, stars: 4, source: 'site', lang: 'bs',
    text: { bs: 'I četiri zvjezdice se lijepo vide, a prosjek gore se računa samo od recenzija koje imaju zvjezdice.' } }
];

(function () {
  'use strict';

  var sec = document.querySelector('[data-reviews]');
  if (!sec) return;
  var I = window.EE_I18N || { lang: 'en', T: function (k) { return k; } }, L = I.lang, T = I.T;
  var C = window.EE_CONFIG || {};
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var preview = local && /[?&]primjeri\b/.test(location.search);
  var list = ((preview ? window.EE_REVIEWS_PREVIEW : window.EE_REVIEWS) || []).filter(function (r) { return r && r.name && r.lang && r.text && r.text[r.lang]; });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function pick(o, lang) { return (o && o[lang]) || ''; }
  function dec(n) { return n.toFixed(1).replace('.', L === 'en' ? '.' : ','); }
  function starLine(n) { return new Array(n + 1).join('★'); }

  var STAR = '<path d="M12 2.6l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.66l-5.9 3.1 1.13-6.57-4.78-4.65 6.6-.96z"/>';
  var ARROW = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';
  function stars(n, cls) {
    var h = '';
    for (var i = 0; i < 5; i++) {
      var f = Math.max(0, Math.min(1, n - i));
      h += '<span class="star" style="--i:' + i + ';--f:' + f + '"><svg class="star__bg" viewBox="0 0 24 24">' + STAR + '</svg>' +
        (f > 0 ? '<span class="star__fill"><svg viewBox="0 0 24 24">' + STAR + '</svg></span>' : '') + '</span>';
    }
    return '<span class="stars ' + (cls || '') + '" role="img" aria-label="' + esc(T('rev.stars', { n: dec(n) })) + '">' + h + '</span>';
  }

  function count(n) {
    var a = n % 10, b = n % 100;
    if (L === 'bs') return T(a === 1 && b !== 11 ? 'rev.count1' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'rev.count2' : 'rev.count', { n: n });
    return T(n === 1 ? 'rev.count1' : 'rev.count', { n: n });
  }

  var BS_MONTHS = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'];
  function monthName(y, m, long) {   // Sep 2026 · Sept. 2026 · septembar 2026. (long: September 2026)
    if (L === 'bs') return BS_MONTHS[m - 1] + ' ' + y + '.';
    return new Date(y, m - 1, 1).toLocaleDateString(L === 'de' ? 'de-DE' : 'en-GB', { month: long ? 'long' : 'short', year: 'numeric' });
  }
  function month(iso) { var m = /^(\d{4})-(\d{2})/.exec(iso || ''); return m ? monthName(+m[1], +m[2]) : ''; }

  var GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.27a12 12 0 0 0 0 10.76z"/><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 1.27 6.62l4.01 3.1C6.22 6.88 8.87 4.77 12 4.77z"/></svg>';
  var SOURCES = { google: 'Google', facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp' };   // 'site': written here, no badge

  function card(r, i) {
    var orig = pick(r.text, r.lang), tr = r.lang !== L ? pick(r.text, L) : '';
    var initials = String(r.name).trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
    var meta = [r.from, r.tour ? T('rev.tour', { n: r.tour }) : '', month(r.date)].filter(Boolean).map(esc).join(' · ');
    var src = SOURCES[r.source];
    return '<article class="review chamfer" data-tilt data-item data-review style="order:' + i + '">' +
      '<div class="review__glare"></div>' +
      (preview ? '<span class="review__sample">Primjer</span>' : '') +
      '<span class="review__q" aria-hidden="true">“</span>' +
      (r.stars ? stars(r.stars, 'review__stars') : '') +
      '<p class="review__text" data-text lang="' + (tr ? L : esc(r.lang)) + '">' + esc(tr || orig) + '</p>' +
      '<button class="review__more" type="button" aria-expanded="false" data-more hidden>' + esc(T('read.more')) + '</button>' +
      (tr ? '<p class="review__trans"><span data-state>' + esc(T('rev.trans')) + '</span> · <button type="button" data-swap>' + esc(T('rev.showorig')) + '</button></p>' : '') +
      '<footer class="review__by">' +
        '<span class="review__avatar">' + esc(initials) + '</span>' +
        '<span><b class="review__name">' + esc(r.name) + '</b>' + (meta ? '<span class="review__meta">' + meta + '</span>' : '') + '</span>' +
        (src ? '<span class="review__src" title="' + src + '">' + (r.source === 'google' ? GOOGLE : '<svg aria-hidden="true"><use href="#i-' + r.source + '"/></svg>') + '<span class="sr-only">' + src + '</span></span>' : '') +
      '</footer></article>';
  }

  /* The invite: last in the wall, and alone while no review is published yet */
  function invite(i) {
    var s = '';
    for (var k = 0; k < 5; k++) s += '<svg viewBox="0 0 24 24" style="--i:' + k + '">' + STAR + '</svg>';
    return '<div class="rv-invite" data-tilt data-item style="order:' + i + '">' +
      '<i class="rv-invite__ghost" aria-hidden="true"></i><i class="rv-invite__ghost" aria-hidden="true"></i>' +
      '<div class="rv-invite__card chamfer">' +
        '<span class="review__q" aria-hidden="true">“</span>' +
        '<span class="rv-invite__stars" aria-hidden="true">' + s + '</span>' +
        '<h3 class="rv-invite__title">' + esc(T('rv.invite.title')) + '</h3>' +
        '<p class="rv-invite__text">' + esc(T('rv.invite.text')) + '</p>' +
        '<button class="btn" type="button" data-reviews-open>' + esc(T('rv.write')) + ARROW + '</button>' +
      '</div></div>';
  }

  /* ---------- Build: two columns from two cards up (desktop), one swipe rail on phones ---------- */
  var wall = $('[data-reviews-wall]', sec);
  var parts = list.map(function (r, i) { return card(r, i); });
  parts.push(invite(list.length));
  var two = parts.length >= 2, cols = two ? ['', ''] : [''];
  parts.forEach(function (h, i) { cols[two ? i % 2 : 0] += h; });
  wall.innerHTML = '<div class="reviews__cols' + (two ? '' : ' reviews__cols--one') + '" data-rail>' +
    cols.map(function (h) { return '<div class="reviews__col">' + h + '</div>'; }).join('') + '</div>' +
    (two ? '<div class="reviews__ui" aria-hidden="true"><span class="reviews__bar"><i data-bar></i></span><span class="reviews__num" data-num></span></div>' : '');
  if (local && (preview || !list.length)) $('.container', sec).insertAdjacentHTML('afterbegin', '<p class="reviews__preview">' + (preview
    ? 'Primjeri, ne prave recenzije · vidiš ih samo ti na svom računaru · <a href="?#reviews">Prikaži bez primjera</a>'
    : 'Lokalni pregled · ovako izgleda dok nema odobrenih recenzija · <a href="?primjeri#reviews">Prikaži s primjerima</a>') + '</p>');

  /* ---------- Score: average of the reviews that have stars ---------- */
  var rated = list.filter(function (r) { return r.stars > 0; });
  var score = $('[data-reviews-score]', sec), avgEl = $('[data-reviews-avg]', sec);
  var avg = rated.length ? rated.reduce(function (s, r) { return s + r.stars; }, 0) / rated.length : 0;
  if (rated.length && score) {
    $('[data-reviews-stars]', sec).innerHTML = stars(Math.round(avg * 2) / 2, 'reviews__stars');
    $('[data-reviews-count]', sec).textContent = count(rated.length);
    avgEl.textContent = dec(avg);
    score.hidden = false;
  } else if (score) { score.parentNode.removeChild(score); score = null; }

  /* The button next to the score opens the form; with no reviews yet the invite card carries it */
  var cta = $('.reviews__aside [data-reviews-open]', sec);
  if (cta && !list.length) cta.parentNode.removeChild(cta);

  /* ---------- Read more, and original / translation ---------- */
  var cards = $$('[data-review]', sec), items = $$('[data-item]', sec), rail = $('[data-rail]', sec);
  function refresh() { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }
  function measure() {
    cards.forEach(function (c) {
      var t = $('[data-text]', c), b = $('[data-more]', c);
      if (c.classList.contains('is-open')) return;
      b.hidden = t.scrollHeight <= t.clientHeight + 2;
    });
  }
  cards.forEach(function (c) {
    var b = $('[data-more]', c);
    b.addEventListener('click', function () {
      var open = c.classList.toggle('is-open');
      b.textContent = T(open ? 'read.less' : 'read.more');
      b.setAttribute('aria-expanded', String(open));
      refresh();
    });
    var swap = $('[data-swap]', c);
    if (swap) swap.addEventListener('click', function () {
      var r = list[+c.style.order], t = $('[data-text]', c), toOrig = swap.textContent === T('rev.showorig');
      t.textContent = toOrig ? pick(r.text, r.lang) : pick(r.text, L);
      t.setAttribute('lang', toOrig ? r.lang : L);
      $('[data-state]', c).textContent = T(toOrig ? 'rev.orig' : 'rev.trans');
      swap.textContent = T(toOrig ? 'rev.showtrans' : 'rev.showorig');
      measure(); refresh();
    });
  });
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener('resize', function () { clearTimeout(measure.t); measure.t = setTimeout(measure, 150); }, { passive: true });

  /* ---------- Entrances: cards rise one after another, stars pop in, the score counts up ---------- */
  function counter() {
    if (!avgEl || !rated.length) return;
    if (still) { avgEl.textContent = dec(avg); return; }
    var t0 = 0;
    (function step(now) {
      if (!t0) t0 = now;
      var k = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(1 - k, 3);
      avgEl.textContent = dec(Math.round(avg * e * 10) / 10);
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  if ('IntersectionObserver' in window && !still) {
    var batch = 0, batchT = 0;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el === score) { el.classList.add('is-in'); counter(); }
        else if (rail.scrollWidth > rail.clientWidth + 1) {   // phones: the whole rail glides in, so the cards to the right are there when swiped to
          items.slice().sort(function (a, b) { return a.style.order - b.style.order; }).forEach(function (c, k) {
            c.style.setProperty('--d', Math.min(k, 3) * 0.12 + 's'); c.classList.add('is-in'); io.unobserve(c);
          });
        } else {
          clearTimeout(batchT); batchT = setTimeout(function () { batch = 0; }, 400);
          el.style.setProperty('--d', (batch++ % 4) * 0.11 + 's');
          el.classList.add('is-in');
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (c) { io.observe(c); });
    if (score) io.observe(score);
  } else {
    items.forEach(function (c) { c.classList.add('is-in'); });
    if (score) score.classList.add('is-in');
    counter();
  }

  /* ---------- Desktop: the two columns drift at different speeds ---------- */
  if (two && window.gsap && window.ScrollTrigger && !still) {
    gsap.registerPlugin(ScrollTrigger);
    var cs = $$('.reviews__col', wall);
    gsap.matchMedia().add('(min-width: 960px)', function () {
      gsap.fromTo(cs[0], { y: 30 }, { y: -30, ease: 'none', scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(cs[1], { y: 110 }, { y: -110, ease: 'none', scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- Phones: swipe rail with a progress line and 2 / 6 ---------- */
  var bar = $('[data-bar]', sec), num = $('[data-num]', sec);
  function track() {
    var max = rail.scrollWidth - rail.clientWidth;
    if (max <= 0 || !bar) return;
    var p = rail.scrollLeft / max;
    bar.style.transform = 'scaleX(' + Math.max(1 / items.length, p) + ')';
    num.textContent = Math.min(items.length, Math.round(p * (items.length - 1)) + 1) + ' / ' + items.length;
  }
  rail.addEventListener('scroll', function () { if (!track.q) { track.q = 1; requestAnimationFrame(function () { track.q = 0; track(); }); } }, { passive: true });
  track();

  /* ==========================================================================
     "Write a review": a dialog with stars, a few fields and a thank-you burst.
     Sent like the other forms (main.js EE.send) to the Google Sheet.
     ========================================================================== */
  var dlg, form, rate, word, starEls, counterEl, status, sendBtn, doneEl, opener = null, opened = 0;

  function waLink(d) {
    var t = T('rev.wa');
    if (d) t += '\n\n' + (d.stars ? starLine(d.stars) + '\n' : '') + d.text + '\n\n— ' + d.name + (d.from ? ', ' + d.from : '');
    return 'https://wa.me/' + ((C.CONTACT || {}).whatsapp || '') + '?text=' + encodeURIComponent(t);
  }

  function build() {
    var months = '', d = new Date(), k;
    d.setDate(1);
    for (k = 0; k < 24; k++) {   // this month and the 23 before it
      var y = d.getFullYear(), m = d.getMonth() + 1;
      months += '<option value="' + y + '-' + (m < 10 ? '0' : '') + m + '">' + esc(monthName(y, m, true)) + '</option>';
      d.setMonth(d.getMonth() - 1);
    }
    var pick5 = '', burst = '', big = '';
    for (k = 1; k <= 5; k++) {
      pick5 += '<input class="rv-rate__in" type="radio" name="stars" id="rv-star-' + k + '" value="' + k + '">' +
        '<label class="rv-star" for="rv-star-' + k + '" style="--i:' + (k - 1) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + STAR + '</svg>' +
        '<span class="sr-only">' + esc(T('rev.stars', { n: k })) + '</span></label>';
      big += '<svg viewBox="0 0 24 24" style="--i:' + (k - 1) + '">' + STAR + '</svg>';
    }
    for (k = 0; k < 16; k++) burst += '<i style="--a:' + Math.round(k * 22.5 + (k % 2) * 8) + 'deg;--r:' + [118, 86, 104, 72][k % 4] + 'px;--k:' + k + '"></i>';
    var field = function (id, label, req, control, err) {
      return '<div class="field' + (id === 'text' ? ' field--full' : '') + '"><label for="rv-' + id + '">' + esc(T(label)) + (req ? ' <span class="req">*</span>' : '') + '</label>' +
        control + (err ? '<span class="field__error">' + esc(T(err)) + '</span>' : '') + '</div>';
    };
    var choose = '<option value="">' + esc(T('rv.choose')) + '</option>';
    document.body.insertAdjacentHTML('beforeend',
      '<dialog class="rv-modal" aria-labelledby="rv-title" data-lenis-prevent>' +
      '<div class="rv-modal__panel chamfer">' +
        '<button class="rv-modal__x" type="button" aria-label="' + esc(T('rv.close')) + '" data-rv-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '<span class="rv-modal__q" aria-hidden="true">“</span>' +
        '<form class="rv-form" novalidate data-rv-form>' +
          '<p class="eyebrow">' + esc(T('rv.eyebrow')) + '</p>' +
          '<h2 class="rv-modal__title" id="rv-title">' + esc(T('rv.title')) + '</h2>' +
          '<fieldset class="rv-rate" data-rv-rate><legend class="rv-rate__legend">' + esc(T('rv.rate')) + ' <span class="req">*</span></legend>' +
            '<div class="rv-rate__row"><div class="rv-rate__stars">' + pick5 + '</div><span class="rv-rate__word" data-rv-word aria-hidden="true">' + esc(T('rv.word0')) + '</span></div>' +
            '<span class="field__error">' + esc(T('rv.err.stars')) + '</span></fieldset>' +
          '<div class="form-grid form-grid--2">' +
            field('name', 'rv.name', true, '<input class="input" id="rv-name" name="name" maxlength="60" autocomplete="name" placeholder="' + esc(T('rv.name.ph')) + '" required>', 'rv.err.name') +
            field('from', 'rv.from', false, '<input class="input" id="rv-from" name="from" maxlength="60" placeholder="' + esc(T('rv.from.ph')) + '">') +
            field('when', 'rv.when', false, '<select class="select" id="rv-when" name="when">' + choose + months + '</select>') +
            field('tour', 'rv.tour', false, '<select class="select" id="rv-tour" name="tour">' + choose + [3, 4, 5].map(function (n) { return '<option value="' + n + '">' + esc(T('rv.days', { n: n })) + '</option>'; }).join('') + '</select>') +
            field('text', 'rv.text', true, '<textarea class="textarea" id="rv-text" name="text" maxlength="1500" placeholder="' + esc(T('rv.text.ph')) + '" required></textarea>' +
              '<span class="rv-count" data-rv-count aria-hidden="true">' + esc(T('rv.count', { n: 0 })) + '</span>', 'rv.err.text') +
            '<div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
            '<label class="toggle field--full"><input type="checkbox" name="consent" required><span class="toggle__box"><svg><use href="#i-check"/></svg></span>' +
              '<span class="toggle__text">' + esc(T('rv.consent')) + ' <a href="terms.html#privacy" target="_blank">' + esc(T('rv.privacy')) + '</a></span></label>' +
          '</div>' +
          '<button class="btn btn--block rv-send" type="submit"><span data-rv-send>' + esc(T('rv.send')) + '</span>' + ARROW + '</button>' +
          '<div class="form-status" data-rv-status role="status" aria-live="polite"></div>' +
        '</form>' +
        '<div class="rv-done" data-rv-done hidden>' +
          '<div class="rv-done__burst" aria-hidden="true"><span class="rv-done__ring"></span>' + burst + '<span class="rv-done__stars">' + big + '</span></div>' +
          '<h2 class="rv-modal__title" data-rv-thanks tabindex="-1"></h2>' +
          '<p class="rv-done__text">' + esc(T('rv.done')) + '</p>' +
          '<div class="rv-done__actions">' +
            (C.REVIEWS_LINK ? '<a class="btn" href="' + esc(C.REVIEWS_LINK) + '" target="_blank" rel="noopener">' + esc(T('rv.google')) + ARROW + '</a>' : '') +
            '<button class="btn btn--ghost" type="button" data-rv-close>' + esc(T('rv.close')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div></dialog>');

    dlg = $('.rv-modal');
    form = $('[data-rv-form]', dlg); rate = $('[data-rv-rate]', dlg); word = $('[data-rv-word]', dlg);
    starEls = $$('.rv-star', dlg); counterEl = $('[data-rv-count]', dlg); status = $('[data-rv-status]', dlg);
    sendBtn = $('.rv-send', dlg); doneEl = $('[data-rv-done]', dlg);
    var text = $('#rv-text', dlg);

    starEls.forEach(function (s, k) { s.addEventListener('pointerenter', function () { show(k + 1); }); });
    $('.rv-rate__stars', dlg).addEventListener('pointerleave', function () { show(chosen()); });
    $$('.rv-rate__in', dlg).forEach(function (r) { r.addEventListener('change', function () { show(chosen(), true); rate.classList.remove('has-error'); }); });
    text.addEventListener('input', function () { counterEl.textContent = T('rv.count', { n: text.value.length }); counterEl.classList.toggle('is-near', text.value.length > 1400); });
    form.addEventListener('input', function (e) { var w = e.target.closest('.field, .toggle'); if (w) w.classList.remove('has-error'); });
    form.addEventListener('submit', submit);
    $$('[data-rv-close]', dlg).forEach(function (b) { b.addEventListener('click', close); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });   // Esc: close with the animation
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });   // a click beside the panel
    dlg.addEventListener('close', function () {
      if (window.EE && window.EE.unlock) window.EE.unlock();
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    });
  }

  function chosen() { var c = $('.rv-rate__in:checked', dlg); return c ? +c.value : 0; }
  function show(n, pop) {
    starEls.forEach(function (s, k) {
      s.classList.toggle('is-on', k < n);
      if (pop) { s.classList.remove('is-pop'); if (k < n) { void s.offsetWidth; s.classList.add('is-pop'); } }
    });
    var w = T('rv.word' + n);
    if (word.textContent !== w) { word.textContent = w; word.classList.remove('is-swap'); void word.offsetWidth; word.classList.add('is-swap'); }
    word.classList.toggle('is-set', n > 0);
  }
  function reset() {
    form.reset(); show(0);
    counterEl.textContent = T('rv.count', { n: 0 }); counterEl.classList.remove('is-near');
    status.className = 'form-status'; status.textContent = '';
    $$('.has-error', form).forEach(function (x) { x.classList.remove('has-error'); });
    form.hidden = false; doneEl.hidden = true; dlg.classList.remove('is-done');
  }

  function open(e) {
    if (e) e.preventDefault();
    opener = e && e.currentTarget;
    if (!dlg) build();
    if (typeof dlg.showModal !== 'function') { window.open(waLink(), '_blank', 'noopener'); return; }   // very old browsers: WhatsApp instead
    if (!doneEl.hidden) reset();
    dlg.showModal();
    dlg.scrollTop = 0;
    if (window.EE && window.EE.lock) window.EE.lock();
    opened = Date.now();
    requestAnimationFrame(function () { requestAnimationFrame(function () { dlg.classList.add('is-in'); }); });
  }
  function close() {
    if (!dlg || !dlg.open) return;
    dlg.classList.remove('is-in');
    setTimeout(function () { if (dlg.open) dlg.close(); }, still ? 0 : 380);
  }

  function submit(e) {
    e.preventDefault();
    var fd = new FormData(form), get = function (k) { return String(fd.get(k) || '').trim(); };
    var data = { type: 'review', name: get('name'), from: get('from'), when: get('when'), tour: get('tour'), stars: chosen(), text: get('text'),
      consent: !!fd.get('consent'), lang: L, page: location.href, submittedAt: new Date().toISOString() };
    var bad = [];
    function need(ok, el) { el.classList.toggle('has-error', !ok); if (!ok) bad.push(el); }
    need(data.stars > 0, rate);
    need(!!data.name, $('#rv-name', dlg).closest('.field'));
    need(data.text.length >= 20, $('#rv-text', dlg).closest('.field'));
    need(data.consent, $('.toggle', form));
    if (bad.length) {
      bad[0].scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
      var first = $('input, textarea', bad[0]);
      if (first) first.focus({ preventScroll: true });
      bad.forEach(function (x) { x.classList.remove('is-shake'); void x.offsetWidth; x.classList.add('is-shake'); });
      return;
    }
    if (get('website') || Date.now() - opened < 3000) { done(data.name); return; }   // bots: a thank-you and nothing sent
    busy(true);
    status.className = 'form-status'; status.textContent = '';
    var go = window.EE && window.EE.send ? window.EE.send(data) : Promise.reject(new Error('no sender'));
    go.then(function () { done(data.name); }, function () { fail(data); }).then(function () { busy(false); });
  }
  function busy(on) {
    sendBtn.disabled = on;
    sendBtn.classList.toggle('is-busy', on);
    $('[data-rv-send]', dlg).textContent = T(on ? 'rv.sending' : 'rv.send');
  }
  function done(name) {
    var first = String(name || '').split(/\s+/)[0];
    var h = $('[data-rv-thanks]', dlg);
    h.textContent = first ? T('rv.thanks', { name: first }) : T('rv.thanks0');
    form.hidden = true; doneEl.hidden = false;
    dlg.classList.remove('is-done'); void dlg.offsetWidth; dlg.classList.add('is-done');
    dlg.scrollTop = 0;
    h.focus({ preventScroll: true });
  }
  function fail(d) {
    status.className = 'form-status is-err';
    status.innerHTML = esc(T('rv.err.send')) + ' <a href="' + esc(waLink(d)) + '" target="_blank" rel="noopener" style="text-decoration:underline">WhatsApp →</a>';
  }

  $$('[data-reviews-open]', sec).forEach(function (b) { b.addEventListener('click', open); });
})();
