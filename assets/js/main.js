/* ==========================================================================
   ENDURO ESCAPE BOSNIA — MAIN SCRIPT
   Smooth scroll (Lenis) + GSAP ScrollTrigger animations + UI components.
   Every component checks that its markup exists, so this file is shared by
   index.html, booking.html and terms.html.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.EE_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduced;
  var lenis = null;
  var I = window.EE_I18N || { lang: 'en', T: function (k) { return k; }, num: function (n) { return String(n); }, money: function (n) { return '€' + n; }, dict: {} };
  var T = I.T;

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  function fmt(n) { return I.num(n); }
  function refresh() { if (hasGsap) ScrollTrigger.refresh(); }
  function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  function load(key, def) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; } }

  /* ------------------------------------------------------------------
     Shared helpers exposed for booking.js
     ------------------------------------------------------------------ */
  function send(payload) {
    var url = (C.SHEETS_ENDPOINT || '').trim();
    if (!url) return Promise.reject(new Error('no address'));   // the form then points to WhatsApp and email
    return fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () { return { ok: true }; });
  }

  function validate(scope) {
    var first = null;
    $$('[required]', scope).forEach(function (input) {
      if (input.closest('[hidden]')) return;
      var wrap = input.closest('.field, .toggle');
      var val = (input.value || '').trim();
      var ok = input.type === 'checkbox' ? input.checked : val !== '';
      if (ok && input.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
      if (ok && input.type === 'date' && input.min) ok = val >= input.min;
      if (wrap) wrap.classList.toggle('has-error', !ok);
      if (!ok && !first) first = input;
    });
    if (first) {
      scrollToEl(first.closest('.field, .toggle') || first, -140);
      setTimeout(function () { first.focus({ preventScroll: true }); }, 400);
    }
    return !first;
  }

  window.EE = {
    send: send, validate: validate, fmt: fmt, refresh: refresh, store: store, load: load, scrollTo: function (el, off) { scrollToEl(el, off); },
    // the page stands still behind a dialog (reviews.js)
    lock: function () { if (lenis) lenis.stop(); document.body.style.overflow = 'hidden'; },
    unlock: function () { if (lenis) lenis.start(); document.body.style.overflow = ''; }
  };

  /* ------------------------------------------------------------------
     Contact details & socials from config
     ------------------------------------------------------------------ */
  (function applyContact() {
    var c = C.CONTACT;
    if (!c) return;
    $$('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + c.whatsapp; });
    $$('[data-tel]').forEach(function (a) { a.href = 'tel:' + c.phone; });
    $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + c.email; });
    $$('[data-phone-display]').forEach(function (e) { e.textContent = c.phoneDisplay; });
    $$('[data-email-display]').forEach(function (e) { e.textContent = c.email; });
  })();

  (function renderSocials() {
    var s = C.SOCIAL || {};
    var keys = Object.keys(s).filter(function (k) { return s[k]; });
    if (!keys.length) return;
    var names = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube' };
    $$('[data-socials]').forEach(function (w) {
      w.innerHTML = keys.map(function (k) {
        return '<a href="' + s[k] + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-' + k + '"/></svg>' + (names[k] || k) + '</a>';
      }).join('');
    });
    $$('[data-social]').forEach(function (a) { var u = s[a.getAttribute('data-social')]; if (u) a.href = u; });
  })();

  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------------------------
     Smooth scroll
     ------------------------------------------------------------------ */
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function scrollToEl(el, offset) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: offset || 0, duration: 1.3 });
    else {
      var y = el.getBoundingClientRect().top + window.scrollY + (offset || 0);
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  function scrollToHash(hash) {
    if (hash === '#top') {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    var el = document.getElementById(hash.slice(1));
    if (el) scrollToEl(el, -60);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    var hashIdx = href.indexOf('#');
    var path = href.slice(0, hashIdx);
    var hash = href.slice(hashIdx);
    if (hash.length < 2) return;
    // only same-page links
    if (path && path !== location.pathname.split('/').pop() && !(path === 'index.html' && /(^|\/)(index\.html)?$/.test(location.pathname))) return;
    if (hash !== '#top' && !document.getElementById(hash.slice(1))) return;
    e.preventDefault();
    closeMenu();
    scrollToHash(hash);
    if (history.replaceState) history.replaceState(null, '', hash);
  });

  /* ------------------------------------------------------------------
     Header: solid on scroll, hide on scroll down, progress bar, mobile bar
     ------------------------------------------------------------------ */
  /* Back to top: a wheel whose tread turns as the page scrolls; its red ring fills up to the end of the page.
     It sits above the WhatsApp button (or in its place on pages without one). */
  var toTop = (function () {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'to-top' + ($('.wa-float') ? ' to-top--stack' : '');
    b.setAttribute('aria-label', T('top'));
    b.innerHTML = '<svg class="to-top__wheel" viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle class="to-top__tread" cx="32" cy="32" r="29" pathLength="56"/><circle class="to-top__track" cx="32" cy="32" r="23"/>' +
      '<circle class="to-top__fill" cx="32" cy="32" r="23" pathLength="100"/></svg>' +
      '<span class="to-top__in"><svg aria-hidden="true"><use href="#i-arrow"/></svg></span><span class="to-top__tip" aria-hidden="true">' + T('top') + '</span>';
    document.body.appendChild(b);
    b.addEventListener('click', function () {
      b.classList.remove('is-launch'); void b.offsetWidth; b.classList.add('is-launch');
      scrollToHash('#top');
      var logo = $('#header .logo');   // keyboard users continue from the top of the page
      if (logo) logo.focus({ preventScroll: true });
    });
    b.addEventListener('animationend', function (e) { if (e.animationName === 'to-top-wave') b.classList.remove('is-launch'); });
    return { el: b, fill: $('.to-top__fill', b) };
  })();

  var header = $('#header');
  var bar = $('.scroll-progress span');
  var mobileBar = $('[data-mobile-bar]');
  var lastY = 0;
  function onScroll(y) {
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      if (!document.body.classList.contains('menu-open')) header.classList.toggle('is-hidden', y > lastY && y > 400);
    }
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && max > 0) bar.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > window.innerHeight * 0.75);
    if (toTop) {
      var p = max > 0 ? Math.min(1, y / max) : 0;
      toTop.fill.style.strokeDashoffset = (100 - p * 100).toFixed(2);
      if (!reduced) toTop.el.style.setProperty('--rot', (y * 0.35).toFixed(1) + 'deg');
      toTop.el.classList.toggle('is-visible', y > window.innerHeight * 0.9);
      toTop.el.classList.toggle('is-end', p > 0.985);
      toTop.el.classList.toggle('is-raised', !!mobileBar && y > window.innerHeight * 0.75);   // phones: above the bottom bar
    }
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (l) { onScroll(l.scroll); });
  else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  onScroll(window.scrollY);

  /* Mobile menu */
  var burger = $('.burger');
  var menu = $('#mobile-menu');
  function openMenu() {
    document.body.classList.add('menu-open');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    if (menu) menu.setAttribute('aria-hidden', 'false');
    if (header) header.classList.remove('is-hidden');
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!document.body.classList.contains('menu-open')) return;
    document.body.classList.remove('menu-open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (menu) menu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener('click', function () {
    if (document.body.classList.contains('menu-open')) closeMenu(); else openMenu();
  });

  /* Active nav link */
  (function navSpy() {
    var links = $$('.nav__link');
    var map = {};
    links.forEach(function (l) { var h = l.getAttribute('href'); if (h.charAt(0) === '#') map[h.slice(1)] = l; });
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !map[en.target.id]) return;
        links.forEach(function (l) { l.classList.remove('is-active'); });
        map[en.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  })();

  /* ------------------------------------------------------------------
     Language switch (EN /  · DE /de/  · BS /bs/)
     ------------------------------------------------------------------ */
  function currentSectionId() {
    var mid = window.innerHeight * 0.4, id = '';
    $$('main section[id]').forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) id = sec.id;
    });
    return id && id !== 'top' ? id : '';
  }
  $$('[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('ee_lang', a.getAttribute('hreflang')); } catch (e) { /* ignore */ }
      var base = a.getAttribute('href').split('#')[0];
      var keep = location.search && /(booking|gallery)\.html/.test(base) ? location.search : '';
      var id = currentSectionId();
      a.setAttribute('href', base + keep + (id ? '#' + id : ''));
    });
  });
  (function langMenu() {                                                  // phones: a tap on the current language opens the other two
    var box = $('.header .lang'), cur = box && $('[aria-current]', box);
    if (!cur) return;
    var small = window.matchMedia('(max-width: 699px)');
    function set(open) {
      box.classList.toggle('is-open', open);
      if (small.matches) cur.setAttribute('aria-expanded', String(open)); else cur.removeAttribute('aria-expanded');
    }
    function isOpen() { return box.classList.contains('is-open'); }
    cur.addEventListener('click', function (e) { if (small.matches) { e.preventDefault(); set(!isOpen()); } });
    document.addEventListener('pointerdown', function (e) { if (isOpen() && !box.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { set(false); cur.focus(); } });
    box.addEventListener('focusout', function (e) { if (isOpen() && e.relatedTarget && !box.contains(e.relatedTarget)) set(false); });
    window.addEventListener('scroll', function () { if (isOpen()) set(false); }, { passive: true });
    if (small.addEventListener) small.addEventListener('change', function () { set(false); });
    set(false);
  })();
  (function langHint() {
    var stored = null;
    var shown = null;
    try { stored = localStorage.getItem('ee_lang'); shown = sessionStorage.getItem('ee_lang_hint'); } catch (e) { /* ignore */ }
    if (stored || shown) return;
    var same = { hr: 'bs', sr: 'bs', sh: 'bs' };                          // Croatian and Serbian browsers: the Bosnian page
    var langs = (navigator.languages || [navigator.language || '']).map(function (l) { l = String(l).slice(0, 2).toLowerCase(); return same[l] || l; });
    var target = langs.filter(function (l) { return I.dict && I.dict[l]; })[0];
    var sw = target && target !== I.lang && $('[data-lang-switch][hreflang="' + target + '"]');
    if (!sw) return;
    var d = (I.dict && I.dict[target]) || {};
    var box = document.createElement('div');
    box.className = 'lang-hint';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', d['lang.hint']);
    box.setAttribute('lang', target);
    box.innerHTML = '<p>' + d['lang.hint'] + '</p><a class="btn btn--sm" href="' + sw.getAttribute('href') + '" hreflang="' + target + '" data-lang-switch>' + d['lang.hint.btn'] + '</a>' +
      '<button type="button" class="lang-hint__x" aria-label="' + (d['close'] || 'Close') + '"><svg><use href="#i-close"/></svg></button>';
    function dismiss() {
      try { localStorage.setItem('ee_lang', I.lang); } catch (e) { /* ignore */ }
      box.classList.remove('is-visible');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 600);
    }
    $('.lang-hint__x', box).addEventListener('click', dismiss);
    $('a', box).addEventListener('click', function () {
      try { localStorage.setItem('ee_lang', target); } catch (e) { /* ignore */ }
      var id = currentSectionId();
      this.setAttribute('href', this.getAttribute('href').split('#')[0] + (location.search && /booking|gallery/.test(location.pathname) ? location.search : '') + (id ? '#' + id : ''));
    });
    function hide() {
      box.classList.remove('is-visible');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 600);
    }
    document.body.appendChild(box);
    setTimeout(function () {
      box.classList.add('is-visible');
      try { sessionStorage.setItem('ee_lang_hint', '1'); } catch (e) { /* ignore */ }   // once per visit
      setTimeout(function () { if (!box.contains(document.activeElement)) hide(); }, 14000);
    }, 2200);
  })();

  /* ------------------------------------------------------------------
     Own bike / rental switch (synced site-wide)
     ------------------------------------------------------------------ */
  var PK = C.PACKAGES || {};
  $$('[data-pkg]').forEach(function (card) {
    var p = PK[card.getAttribute('data-pkg')];
    var el = $('[data-price]', card);
    if (p && el) { el.setAttribute('data-own', p.own); el.setAttribute('data-rental', p.rental); }
  });

  function setBike(mode, anim) {
    root.setAttribute('data-bike', mode);
    try { sessionStorage.setItem('ee_bike', mode); } catch (e) { /* ignore */ }
    $$('[data-bike-switch] [data-bike]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-bike') === mode)); });
    $$('[data-price]').forEach(function (el) {
      var target = +el.getAttribute('data-' + mode);
      if (anim && animate) {
        var o = { v: +el.textContent.replace(/\D/g, '') || target };
        gsap.to(o, { v: target, duration: 0.9, ease: 'power3.out', onUpdate: function () { el.textContent = fmt(Math.round(o.v)); } });
      } else el.textContent = fmt(target);
    });
    $$('[data-perday]').forEach(function (el) {
      var price = +$('[data-price]', el.closest('[data-pkg]')).getAttribute('data-' + mode);
      el.textContent = I.money(Math.round(price / +el.getAttribute('data-days')));
    });
    $$('[data-book-link]').forEach(function (a) {
      var pkg = a.closest('[data-pkg]').getAttribute('data-pkg');
      a.setAttribute('href', 'booking.html?package=' + pkg + '&bike=' + mode);
    });
    updateChecklist();
    if (anim && animate) {
      gsap.fromTo('.bike-pane[data-when="' + mode + '"]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' });
      gsap.fromTo('.chip[data-when="' + mode + '"]', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.06, ease: 'back.out(2)' });
    }
    if (anim) refresh();
  }
  $$('[data-bike-switch] [data-bike]').forEach(function (b) {
    b.addEventListener('click', function () { setBike(b.getAttribute('data-bike'), true); });
  });

  /* ------------------------------------------------------------------
     Guide: bars grow when they come into view, a month tells its numbers
     ------------------------------------------------------------------ */
  (function guide() {
    var grow = $$('[data-grow]'), box = $('[data-climate]');
    if (!('IntersectionObserver' in window)) grow.forEach(function (el) { el.classList.add('is-in'); });
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -18% 0px' });
      grow.forEach(function (el) { io.observe(el); });
    }
    if (!box) return;
    var read = $('[data-climate-read]', box), months = $$('[data-m]', box);
    function pick(e) {
      var m = e.target.closest('[data-m]');
      if (!m) return;
      var id = m.getAttribute('data-m'), src = $('[data-m="' + id + '"][data-say]', box);
      months.forEach(function (x) { x.classList.toggle('is-pick', x.getAttribute('data-m') === id); });
      read.innerHTML = '<b></b><span></span>';
      read.firstChild.textContent = src.getAttribute('data-name');
      read.lastChild.textContent = src.getAttribute('data-say');
    }
    box.addEventListener('pointerover', pick);
    box.addEventListener('click', pick);
  })();

  /* ------------------------------------------------------------------
     Riding levels (expanding panels)
     ------------------------------------------------------------------ */
  (function levels() {
    var items = $$('[data-levels] .level');
    if (!items.length) return;
    var desktop = window.matchMedia('(min-width: 960px)');
    function activate(l) {
      items.forEach(function (x) { var on = x === l; x.classList.toggle('is-active', on); x.setAttribute('aria-expanded', String(on)); });
    }
    items.forEach(function (l) {
      l.addEventListener('mouseenter', function () { if (desktop.matches) activate(l); });
      l.addEventListener('focus', function () { activate(l); });
      l.addEventListener('click', function () { activate(l); });
    });
  })();

  /* ------------------------------------------------------------------
     Team "read more"
     ------------------------------------------------------------------ */
  $$('.member__toggle').forEach(function (btn) {
    var more = document.getElementById(btn.getAttribute('aria-controls'));
    if (!more) return;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      $('span', btn).textContent = open ? T('read.less') : T('read.more');
      if (animate) {
        if (open) {
          more.classList.add('is-open');
          gsap.fromTo(more, { height: 0 }, { height: 'auto', duration: 0.8, ease: 'expo.out', onComplete: refresh });
          gsap.from(more.children, { y: 20, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'expo.out' });
        } else {
          gsap.to(more, { height: 0, duration: 0.5, ease: 'expo.inOut', onComplete: function () { more.classList.remove('is-open'); refresh(); } });
        }
      } else {
        more.classList.toggle('is-open', open);
        more.style.height = open ? 'auto' : '0';
      }
    });
  });

  /* ------------------------------------------------------------------
     Checklist (saved in localStorage)
     ------------------------------------------------------------------ */
  var checkState = load('ee_checklist', {});
  function updateChecklist() {
    var all = $$('[data-checklist] .check');
    if (!all.length) return;
    var visible = all.filter(function (b) { return getComputedStyle(b).display !== 'none'; });
    var done = visible.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; });
    var c = $('[data-check-count]'), t = $('[data-check-total]');
    if (c) c.textContent = done.length;
    if (t) t.textContent = visible.length;
  }
  $$('[data-checklist] .check').forEach(function (b) {
    if (checkState[b.getAttribute('data-key')]) b.setAttribute('aria-checked', 'true');
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      checkState[b.getAttribute('data-key')] = on;
      store('ee_checklist', checkState);
      updateChecklist();
      if (on && animate) gsap.fromTo($('.check__box', b), { scale: 0.5 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    });
  });
  window.EE.updateChecklist = updateChecklist;

  /* ------------------------------------------------------------------
     Photo albums (Accommodation: hotel | food) — accessible tabs
     ------------------------------------------------------------------ */
  $$('[data-album-tabs]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      list.setAttribute('data-active', tab.id.replace('tab-', ''));
      if (focus) tab.focus();
      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (animate) {
        var tiles = $$('.hotel-bento > .hb, .meals li', panel);
        gsap.fromTo(tiles, { opacity: 0, y: 26, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', clearProps: 'transform' });
      }
      refresh();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { if (t.getAttribute('aria-selected') !== 'true') select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ------------------------------------------------------------------
     Map (loads only after consent click — GDPR friendly)
     ------------------------------------------------------------------ */
  $$('[data-map]').forEach(function (m) {
    var btn = $('[data-map-load]', m);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = m.getAttribute('data-src') + '&hl=' + I.lang;
      f.title = T('map.title');
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      var h0 = m.offsetHeight;
      m.appendChild(f);
      m.classList.add('is-loaded');
      if (hasGsap && !reduced) gsap.from(m, { height: h0, duration: .7, ease: 'power3.out', clearProps: 'height', onComplete: refresh });
      else refresh();
    });
  });

  /* ------------------------------------------------------------------
     Gallery lightbox
     ------------------------------------------------------------------ */
  var lb = $('[data-lightbox]');
  var groups = {};
  $$('[data-gallery] .gallery__item').forEach(function (a) { if (!a.hasAttribute('data-lb')) a.setAttribute('data-lb', 'gallery'); });
  $$('a[data-lb]').forEach(function (a) { var g = a.getAttribute('data-lb'); (groups[g] = groups[g] || []).push(a); });
  var gItems = [], lbIdx = 0, lbOpener = null;
  var lbVid = lb ? $('.lightbox__video', lb) : null;
  function lbStopVideo() {
    if (!lbVid) return;
    lbVid.pause();
    lbVid.removeAttribute('src');
    lbVid.load();
    lbVid.hidden = true;
  }
  // Filtered-out photos (gallery filter) are skipped while browsing
  function groupItems(g) { return (groups[g] || []).filter(function (a) { return !a.classList.contains('is-out'); }); }
  function lbShow() {
    var a = gItems[lbIdx];
    var img = $('.lightbox__img', lb);
    var thumb = $('img', a);
    var isVideo = a.hasAttribute('data-video') && lbVid;
    var media = img;
    lbStopVideo();
    if (isVideo) {
      img.hidden = true;
      img.removeAttribute('src');
      lbVid.hidden = false;
      lbVid.poster = a.getAttribute('data-poster') || (thumb ? thumb.getAttribute('src') : '');
      lbVid.src = a.getAttribute('href');
      var pr = lbVid.play();
      if (pr && pr.catch) pr.catch(function () { /* the visitor can press play */ });
      media = lbVid;
    } else {
      img.hidden = false;
      img.src = a.getAttribute('href');
      img.alt = thumb ? thumb.alt : '';
    }
    $('[data-lb-count]', lb).textContent = (lbIdx + 1) + ' / ' + gItems.length;
    var cap = $('[data-lb-cap]', lb);
    if (cap) cap.textContent = thumb ? thumb.alt : '';
    var next = gItems[(lbIdx + 1) % gItems.length];
    if (next && !next.hasAttribute('data-video')) { var pre = new Image(); pre.src = next.getAttribute('href'); }
    if (animate) gsap.fromTo(media, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' });
  }
  function openLightbox(group, i, opener) {
    gItems = groupItems(group);
    if (!gItems.length) return;
    lbIdx = Math.max(0, Math.min(i || 0, gItems.length - 1)); lbOpener = opener || null;
    lbShow();
    lb.classList.add('is-open');
    lb.classList.toggle('is-single', gItems.length < 2);
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    $('[data-lb-close]', lb).focus();
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    lbStopVideo();
    if (lenis) lenis.start();
    document.body.style.overflow = '';
    if (lbOpener) lbOpener.focus();
  }
  function lbStep(d) { lbIdx = (lbIdx + d + gItems.length) % gItems.length; lbShow(); }
  if (lb) {
    Object.keys(groups).forEach(function (g) {
      groups[g].forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          openLightbox(g, a.classList.contains('hb--last') ? 0 : groupItems(g).indexOf(a), a);  // "View all" starts at photo 1
        });
      });
    });
    $$('[data-lb-open]').forEach(function (b) { b.addEventListener('click', function () { openLightbox(b.getAttribute('data-lb-open'), 0, b); }); });
    $('[data-lb-close]', lb).addEventListener('click', closeLightbox);
    $('[data-lb-prev]', lb).addEventListener('click', function () { lbStep(-1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { lbStep(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { sx = e.target.closest('video') ? null : e.clientX; });
    lb.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 50) lbStep(e.clientX < sx ? 1 : -1); sx = null; });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') lbStep(1);
      if (e.key === 'ArrowLeft') lbStep(-1);
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeLightbox(); } });

  /* ------------------------------------------------------------------
     Videos: hero backgrounds + muted preview loops
     Load only when near the screen, play only while visible.
     Reduced motion / data saver: the poster images stay.
     ------------------------------------------------------------------ */
  (function videos() {
    var vids = $$('video[data-video-bg], video[data-preview]');
    if (!vids.length || !('IntersectionObserver' in window)) return;
    var conn = navigator.connection || {};
    if (reduced || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) return;
    var small = window.matchMedia('(max-width: 700px)');
    function start(v) {
      if (!v.getAttribute('src')) {
        v.muted = true;
        v.addEventListener('playing', function () { v.classList.add('is-playing'); });
        v.src = (small.matches && v.getAttribute('data-src-mobile')) || v.getAttribute('data-src');
      }
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay refused: the poster stays */ });
    }
    /* Starting a video decoder can freeze the page for a moment, so: never while scrolling, and one at a time */
    var queue = [], timer = 0, scrolled = 0;
    window.addEventListener('scroll', function () { scrolled = performance.now(); }, { passive: true });
    function pump() {
      timer = 0;
      if (performance.now() - scrolled < 180) { timer = setTimeout(pump, 90); return; }
      var v = queue.shift();
      while (v && !v._near) v = queue.shift();
      if (v) start(v);
      if (queue.length) timer = setTimeout(pump, 220);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        v._near = en.isIntersecting;
        if (v._near) { if (queue.indexOf(v) < 0) queue.push(v); if (!timer) timer = setTimeout(pump, 60); }
        else if (v.getAttribute('src')) v.pause();
      });
    }, { rootMargin: '150px 0px' });
    vids.forEach(function (v) { io.observe(v); });
  })();

  /* ------------------------------------------------------------------
     Photo grids: reveal on scroll, filter chips, "show all", ?f=crew
     ------------------------------------------------------------------ */
  var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    var k = 0;
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.style.transitionDelay = (k++ % 6) * 70 + 'ms';
      en.target.classList.add('is-in');
      revealIO.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function revealItems(items) {
    items.forEach(function (it) {
      if (!revealIO || !animate) { it.classList.add('is-in'); return; }
      it.classList.remove('is-in');
      revealIO.observe(it);
    });
  }
  revealItems($$('.pg__item'));

  (function photoFilter() {
    var grid = $('[data-photos]');
    if (!grid) return;
    var items = $$('.pg__item', grid);
    var chips = $$('[data-filter]');
    var more = $('[data-photos-more]');
    var limit = +grid.getAttribute('data-limit') || 20;
    var cur = 'all', expanded = false;
    function apply(changed) {
      var n = 0, shown = [];
      items.forEach(function (it) {
        var match = cur === 'all' || it.getAttribute('data-cat') === cur;
        var visible = match && (cur !== 'all' || expanded || n < limit);
        if (match) n++;
        it.classList.toggle('is-out', !match);
        if (visible && it.hidden) shown.push(it);
        it.hidden = !visible;
      });
      if (more) more.hidden = cur !== 'all' || expanded || n <= limit;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === cur)); });
      if (changed) revealItems(shown);
      refresh();
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        if (f === cur) return;
        cur = f;
        items.forEach(function (it) { it.hidden = true; });   // so every visible photo animates in again
        apply(true);
        if (history.replaceState) history.replaceState(null, '', (cur === 'all' ? location.pathname : '?f=' + cur) + '#photos');
      });
    });
    if (more) more.addEventListener('click', function () { expanded = true; apply(true); });
    var m = /[?&]f=([a-z]+)/.exec(location.search);
    if (m && chips.some(function (c) { return c.getAttribute('data-filter') === m[1]; })) cur = m[1];
    apply(false);
  })();

  /* ------------------------------------------------------------------
     FAQ: accordion + search + categories
     ------------------------------------------------------------------ */
  (function faq() {
    var list = $('[data-faq]');
    if (!list) return;
    var items = $$('.faq-item', list);
    var cat = 'all', term = '', timer;
    function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }   // "cizme" also finds "čizme"
    function toggle(item) {
      var a = $('.faq-a', item);
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      $('.faq-q', item).setAttribute('aria-expanded', String(open));
      a.style.height = a.scrollHeight + 'px';
      if (!open) { void a.offsetHeight; a.style.height = '0px'; }
      setTimeout(function () { if (item.classList.contains('is-open')) a.style.height = 'auto'; refresh(); }, 520);
    }
    items.forEach(function (item) { $('.faq-q', item).addEventListener('click', function () { toggle(item); }); });
    function filter() {
      var n = 0;
      items.forEach(function (item) {
        var show = (cat === 'all' || item.getAttribute('data-cat') === cat) && (!term || plain(item.textContent).indexOf(term) > -1);
        item.hidden = !show;
        if (show) n++;
      });
      var empty = $('[data-faq-empty]');
      if (empty) empty.classList.toggle('is-visible', n === 0);
      refresh();
    }
    var search = $('[data-faq-search]');
    if (search) search.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { term = plain(search.value.trim()); filter(); }, 180);
    });
    $$('.faq-cat').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.faq-cat').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        cat = b.getAttribute('data-cat');
        filter();
      });
    });
  })();

  /* ------------------------------------------------------------------
     Quick enquiry form (index.html)
     ------------------------------------------------------------------ */
  (function enquiry() {
    var form = $('[data-enquiry]');
    if (!form) return;
    var started = Date.now();
    form.addEventListener('input', function (e) {
      var w = e.target.closest('.field, .toggle');
      if (w) w.classList.remove('has-error');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var status = $('[data-status]', form);
      if (form.website.value || Date.now() - started < 2500) { status.className = 'form-status is-ok'; status.textContent = T('enq.thanks'); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      delete data.website;
      data.type = 'enquiry';
      data.lang = I.lang;
      data.page = location.href;
      data.submittedAt = new Date().toISOString();
      var btn = $('[type="submit"]', form);
      btn.disabled = true;
      send(data).then(function () {
        status.className = 'form-status is-ok';
        status.textContent = T('enq.ok');
        form.reset();
      }).catch(function () {
        status.className = 'form-status is-err';
        status.textContent = T('enq.err');
      }).then(function () { btn.disabled = false; });
    });
  })();

  /* ------------------------------------------------------------------
     GSAP animations
     ------------------------------------------------------------------ */
  function splitWords(el, masked) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            if (masked) { var i = document.createElement('span'); i.className = 'wi'; i.textContent = p; w.appendChild(i); }
            else w.textContent = p;
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('w')) walk(n);
      });
    })(el);
    return $$('.w', el);
  }

  /* Pinned horizontal section is created FIRST so every later ScrollTrigger accounts for its pin spacing */
  function setupAreas() {
    var areas = $('[data-areas]');
    if (areas) {
      var mm = gsap.matchMedia();
      mm.add('(min-width: 960px)', function () {
        areas.classList.add('is-horizontal');
        var pin = $('.areas__pin', areas), rail = $('[data-areas-rail]', areas), prog = $('[data-areas-progress]', areas);
        var dist = function () { return rail.scrollWidth - window.innerWidth; };
        var tween = gsap.to(rail, {
          x: function () { return -dist(); }, ease: 'none',
          scrollTrigger: {
            trigger: pin, pin: true, start: 'top top', end: function () { return '+=' + dist(); },
            scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: function (self) { if (prog) prog.style.transform = 'scaleX(' + self.progress + ')'; }
          }
        });
        $$('.area-card', areas).forEach(function (card) {
          var img = $('img', card);
          gsap.set(img, { scale: 1.18 });
          gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        });
        return function () { areas.classList.remove('is-horizontal'); };
      });
    }
  }

  function setupAnimations() {
    setupAreas();
    // Split headings: words rise from a mask
    $$('[data-split]').forEach(function (el) {
      var words = splitWords(el, true).map(function (w) { return w.firstChild; });
      gsap.from(words, { yPercent: 135, rotate: 3, duration: 1.15, ease: 'expo.out', stagger: 0.045, scrollTrigger: { trigger: el, start: 'top 86%' } });
    });

    // Intro statement: words light up while scrolling
    $$('[data-scrub-words]').forEach(function (el) {
      var words = splitWords(el, false);
      gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true } });
    });

    // Reveals use explicit end values and hand transforms back to CSS when done
    // (elements with CSS transform transitions/hover effects would otherwise get stuck).
    function reveal(targets, trigger, y, start, stagger) {
      gsap.fromTo(targets, { y: y, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: stagger || 0, clearProps: 'transform,translate,rotate,scale,opacity',
        scrollTrigger: { trigger: trigger, start: start, once: true }
      });
    }
    $$('[data-reveal]').forEach(function (el) { reveal(el, el, 44, 'top 90%'); });
    $$('[data-reveal-group]').forEach(function (g) { reveal(g.children, g, 56, 'top 86%', 0.08); });

    $$('[data-clip-reveal]').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 86%' } });
      var img = $('img', el);
      if (img) gsap.from(img, { scale: 1.35, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
    });

    $$('[data-parallax]').forEach(function (el) {
      var img = $('img', el);
      if (!img) return;
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Team: photos come alive (B&W → colour), ghost names drift, red frames counter-move
    $$('[data-member]').forEach(function (m) {
      var flip = m.classList.contains('member--flip');
      ScrollTrigger.create({ trigger: $('.member__frame', m), start: 'top 62%', once: true, onEnter: function () { m.classList.add('is-live'); } });
      var ghost = $('[data-ghost]', m);
      if (ghost) gsap.fromTo(ghost, { xPercent: flip ? -6 : 10 }, { xPercent: flip ? 10 : -6, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo($('.member__index', m), { yPercent: 40 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($('.member__caption', m), { xPercent: flip ? -40 : 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 60%' } });
      reveal($$('.member__body > :not(.member__ghost):not(.member__name)', m), $('.member__body', m), 40, 'top 82%', 0.07);
    });

    // Hero parallax
    if ($('.hero')) {
      gsap.to('[data-hero-media]', { yPercent: 22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__inner', { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // Counters
    $$('[data-counter]').forEach(function (el) {
      var end = +el.getAttribute('data-counter'), o = { v: 0 };
      el.textContent = '0';
      gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: function () { el.textContent = Math.round(o.v); } });
    });

    // Marquees (react to scroll speed & direction). They run only while on screen:
    // a moving marquee makes the browser redo style + layer work for the whole page every frame.
    var tweens = [];
    $$('[data-marquee]').forEach(function (track) {
      var dir = +track.getAttribute('data-marquee');
      track.innerHTML = track.innerHTML + track.innerHTML + track.innerHTML + track.innerHTML;
      var tw = gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 30, ease: 'none', repeat: -1 });
      tweens.push(tw);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          if (es[es.length - 1].isIntersecting) tw.resume(); else tw.pause();
        }, { rootMargin: '-1px 0px' }).observe(track.parentNode);
      }
    });
    if (tweens.length) {
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: function (self) {
          var boost = gsap.utils.clamp(0, 5, Math.abs(self.getVelocity()) / 400);
          var sign = self.direction;
          tweens.forEach(function (t) {
            if (t.paused()) return;
            gsap.to(t, { timeScale: sign * (1 + boost), duration: 0.25, overwrite: true });
            gsap.to(t, { timeScale: sign, duration: 1.2, delay: 0.3 });
          });
        }
      });
    }

    // Mega outline text slides sideways
    $$('[data-mega]').forEach(function (el) {
      gsap.fromTo(el, { xPercent: 4 }, { xPercent: -38, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Timeline line + dots
    var tl = $('[data-timeline]');
    if (tl) {
      gsap.fromTo($('.tl__fill', tl), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 62%', end: 'bottom 62%', scrub: true } });
      $$('.tl__item', tl).forEach(function (item) {
        ScrollTrigger.create({ trigger: item, start: 'top 62%', onEnter: function () { item.classList.add('is-passed'); }, onLeaveBack: function () { item.classList.remove('is-passed'); } });
      });
    }

    // Radar: rings grow, routes draw, then flow
    var radar = $('[data-radar]');
    if (radar) {
      // Its SVG animations repaint on the CPU every frame, so they pause while the radar is off screen
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { radar.classList.toggle('is-off', !es[es.length - 1].isIntersecting); }).observe(radar);
      }
      var routes = $$('[data-route]', radar);
      routes.forEach(function (p) { var len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
      gsap.timeline({ scrollTrigger: { trigger: radar, start: 'top 75%' } })
        .from($$('.radar__ring', radar), { scale: 0, svgOrigin: '300 300', opacity: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out' })
        .from($$('[data-pin]', radar), { opacity: 0, y: 12, duration: 0.7, stagger: 0.12, ease: 'expo.out' }, '-=0.8')
        .to(routes, {
          strokeDashoffset: 0, duration: 1.4, stagger: 0.2, ease: 'power2.inOut',
          onComplete: function () { routes.forEach(function (p) { p.style.strokeDasharray = '6 8'; p.style.strokeDashoffset = '0'; p.classList.add('is-flow'); }); }
        }, '-=0.6');
    }

    // Package card tilt + magnetic buttons (desktop pointers only)
    if (!isTouch) {
      $$('[data-tilt]').forEach(function (card) {
        gsap.set(card, { transformPerspective: 1100 });
        var rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
        var ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          ry((x - 0.5) * 9); rx((0.5 - y) * 7);
          card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
        });
        card.addEventListener('pointerleave', function () { rx(0); ry(0); });
      });
      $$('.magnetic').forEach(function (btn) {
        var xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
        var yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
        btn.addEventListener('pointermove', function (e) {
          var r = btn.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.3);
        });
        btn.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
      });
    }
  }

  /* Hero intro — runs when the preloader lifts */
  function heroIntro() {
    if (!animate || !$('.hero')) return;
    var lines = $$('[data-hero-title] .line > span');
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('[data-hero-eyebrow]', { y: 24, opacity: 0, duration: 1 }, 0.05)
      .from(lines, { yPercent: 112, duration: 1.4, stagger: 0.13 }, 0.1)
      .from('[data-hero-fade]', { y: 34, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.5)
      .from('.hero__badge', { scale: 0.3, rotate: -120, opacity: 0, duration: 1.4 }, 0.6)
      .from('.hero__scroll', { opacity: 0, duration: 1 }, 1)
      // About: the name tags on the photo draw in after the title
      .from('.hero .duo__dot', { scale: 0, duration: 0.5, ease: 'back.out(3)', stagger: 0.18 }, 1.1)
      .from('.hero .duo__line', { scaleX: 0, duration: 0.6, stagger: 0.18 }, 1.35)
      .from('.hero .duo__label', { opacity: 0, x: function (i, el) { return el.closest('.duo__tag--left') ? 34 : -34; }, duration: 0.8, stagger: 0.18 }, 1.5);
  }

  function preloader(done) {
    var pre = $('.preloader');
    if (!pre) { done(); return; }
    if (root.classList.contains('no-preloader') || !animate) { pre.parentNode.removeChild(pre); done(); return; }
    try { sessionStorage.setItem('ee_seen', '1'); } catch (e) { /* ignore */ }
    if (lenis) lenis.stop();
    var count = $('[data-count]', pre), barEl = $('.preloader__bar span', pre), o = { v: 0 };
    var safety = setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); if (lenis) lenis.start(); }, 6000);
    gsap.timeline()
      .from($('.preloader__logo', pre), { opacity: 0, scale: 0.9, y: 14, duration: 0.9, ease: 'expo.out' }, 0)
      .to(o, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: function () { count.textContent = Math.round(o.v); barEl.style.transform = 'scaleX(' + o.v / 100 + ')'; } }, 0)
      .to($('.preloader__inner', pre), { opacity: 0, y: -24, duration: 0.35, ease: 'power2.in' })
      .to(pre, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: 'expo.inOut' })
      .call(done, null, '-=0.75')
      .call(function () { clearTimeout(safety); if (pre.parentNode) pre.parentNode.removeChild(pre); if (lenis) lenis.start(); });
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  setBike(root.getAttribute('data-bike') === 'rental' ? 'rental' : 'own', false);

  if (animate) {
    root.classList.add('is-anim');
    gsap.config({ nullTargetWarn: false });
    if ($('.hero')) {
      gsap.set($$('[data-hero-title] .line > span'), { yPercent: 112 });
    }
    setupAnimations();
  } else {
    $$('.tl__item').forEach(function (i) { i.classList.add('is-passed'); });
    $$('[data-route]').forEach(function (p) { p.classList.add('is-flow'); });
  }

  var fit = $('[data-hero-fit]');
  if (fit && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { fit.classList.toggle('is-off', !es[es.length - 1].isIntersecting); }).observe($('.hero'));
  }

  preloader(function () {
    if (animate && $('.hero')) gsap.set($$('[data-hero-title] .line > span'), { clearProps: 'transform' });
    heroIntro();
  });

  window.addEventListener('load', function () {
    refresh();
    if (location.hash && location.hash.length > 1) setTimeout(function () { scrollToHash(location.hash); }, 150);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
})();
