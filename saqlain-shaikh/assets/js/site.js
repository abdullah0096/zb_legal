/* ==========================================================================
   Adv. Saqlain Shoeb Shaikh — site behaviour
   Progressive enhancement throughout: every page is complete without JS.
   Patterns carried over from the ZB Legal Solutions build (nav, sticky
   header, form validation); motion limited to the ui-ux-pro-max "subtle"
   and "standard" tiers.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.remove('no-js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  /* ---------- Navigation ---------- */
  function initNav() {
    var btn = $('.masthead__toggle');
    var nav = $('#site-nav');
    if (!btn || !nav) return;

    // Matches the 960px breakpoint in styles.css where the nav goes inline.
    var wide = window.matchMedia('(min-width: 960px)');

    function set(open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
      nav.classList.toggle('is-open', open);
      // The menu is a full-screen sheet on small screens: stop the page behind it scrolling.
      root.classList.toggle('nav-open', open);
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
    });
    function onWide() { if (wide.matches) set(false); }
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  /* ---------- Header rule on scroll ---------- */
  function initMasthead() {
    var head = $('.masthead');
    if (!head) return;
    var queued = false;
    function update() { head.classList.toggle('is-stuck', window.scrollY > 4); queued = false; }
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Tabs (WAI-ARIA pattern, automatic activation) ---------- */
  function initTabs() {
    $$('[data-tabs]').forEach(function (group) {
      var tabs = $$('[role="tab"]', group);
      var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

      function select(i, focus) {
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          if (panels[j]) panels[j].hidden = !on;
        });
        if (focus) tabs[i].focus();
      }

      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(i, false); });
        t.addEventListener('keydown', function (e) {
          var n = tabs.length, next = null;
          if (e.key === 'ArrowRight') next = (i + 1) % n;
          else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n;
          else if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = n - 1;
          if (next === null) return;
          e.preventDefault();
          select(next, true);
        });
      });

      var initial = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
      select(initial < 0 ? 0 : initial, false);
    });
  }

  /* ---------- Table of contents scroll-spy (practice page) ---------- */
  function initToc() {
    var links = $$('.toc a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);

    // On small screens the contents are a horizontal strip; keep the current
    // item centred in it. Only the strip scrolls, never the page.
    function reveal(a) {
      var strip = a.closest('ol');
      if (!strip || strip.scrollWidth <= strip.clientWidth) return;
      var item = a.parentNode;
      var left = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2;
      if (strip.scrollTo) strip.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
      else strip.scrollLeft = left;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = map[entry.target.id];
        if (a) { a.setAttribute('aria-current', 'true'); reveal(a); }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Document checklist (tax page) ---------- */
  function initChecklist() {
    var list = $('[data-checklist]');
    if (!list) return;
    var KEY = 'ss-checklist-v1';
    var saved = {};
    try { saved = JSON.parse(store.get(KEY) || '{}') || {}; } catch (e) { saved = {}; }

    var boxes = $$('input[type="checkbox"]', list);
    var count = $('[data-checklist-count]');

    function render() {
      if (!count) return;
      var done = boxes.filter(function (b) { return b.checked; }).length;
      count.textContent = done + ' of ' + boxes.length + ' ready';
    }

    boxes.forEach(function (b) {
      if (saved[b.name]) b.checked = true;
      b.addEventListener('change', function () {
        saved[b.name] = b.checked;
        store.set(KEY, JSON.stringify(saved));
        render();
      });
    });

    var reset = $('[data-checklist-reset]');
    if (reset) reset.addEventListener('click', function () {
      boxes.forEach(function (b) { b.checked = false; });
      saved = {};
      store.set(KEY, '{}');
      render();
    });

    var print = $('[data-print]');
    if (print) print.addEventListener('click', function () { window.print(); });
    render();
  }

  /* ---------- Enquiry form ----------
     No server is attached. A valid submission composes an email in the
     visitor's own mail app, addressed to the advocate, with the fields laid
     out. Swap `action` for Formspree / Netlify / your endpoint and remove
     data-compose="mail" to post directly instead (see README). */
  function initForm() {
    var form = $('#enquiry');
    if (!form) return;

    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var PHONE = /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/;

    // Pre-select the topic when arriving from a practice-area link: contact.html?topic=tax
    var topic = new URLSearchParams(window.location.search).get('topic');
    var select = form.elements.topic;
    if (topic && select) {
      Array.prototype.forEach.call(select.options, function (o) { if (o.dataset.key === topic) select.value = o.value; });
    }

    function wrap(el) { return el.closest('.field') || el.closest('.consent'); }
    function check(el) {
      var v = (el.value || '').trim();
      var ok = true;
      if (el.required) ok = el.type === 'checkbox' ? el.checked : v !== '';
      if (ok && v && el.type === 'email') ok = EMAIL.test(v);
      if (ok && v && el.dataset.validate === 'phone') ok = PHONE.test(v.replace(/[\s-]/g, ''));
      var w = wrap(el);
      if (w) w.classList.toggle('is-invalid', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      return ok;
    }

    var fields = $$('input:not([type="hidden"]):not([name="company"]), select, textarea', form);
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { check(el); });
      el.addEventListener('input', function () { var w = wrap(el); if (w && w.classList.contains('is-invalid')) check(el); });
      el.addEventListener('change', function () { var w = wrap(el); if (w && w.classList.contains('is-invalid')) check(el); });
    });

    form.addEventListener('submit', function (e) {
      var bad = null;
      fields.forEach(function (el) { if (!check(el) && !bad) bad = el; });
      if (bad) {
        e.preventDefault();
        bad.focus();
        return;
      }
      if (form.elements.company && form.elements.company.value) { e.preventDefault(); return; } // honeypot

      if (form.dataset.compose !== 'mail') return; // real endpoint: let it post

      e.preventDefault();
      var f = form.elements;
      var subject = 'Enquiry: ' + f.topic.value + ' (' + f.name.value.trim() + ')';
      var body = [
        'Name: ' + f.name.value.trim(),
        'Phone: ' + f.phone.value.trim(),
        'Email: ' + (f.email.value.trim() || '-'),
        'Topic: ' + f.topic.value,
        '',
        f.message.value.trim()
      ].join('\n');
      var to = form.dataset.to;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      var status = $('.form__status', form);
      if (status) { status.hidden = false; status.focus(); }
    });
  }

  /* ---------- Reveal on scroll ----------
     motion.csv rows 4–5: y 14px, 520ms power2.out, stagger 80ms capped at
     8 siblings. Skipped entirely under reduced motion. */
  function initReveal() {
    var els = $$('[data-reveal]');
    if (!els.length || reduce || !('IntersectionObserver' in window)) return;
    root.classList.add('motion');

    var groups = new Map();
    els.forEach(function (el) {
      var p = el.parentElement;
      if (!groups.has(p)) groups.set(p, []);
      groups.get(p).push(el);
    });
    groups.forEach(function (items) {
      items.forEach(function (el, i) { el.style.transitionDelay = (Math.min(i, 7) * 80) + 'ms'; });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        entry.target.classList.add('is-in');
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });

    // Anything already on screen at load should not wait for a scroll.
    window.requestAnimationFrame(function () {
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.95) { el.classList.add('is-in'); io.unobserve(el); }
      });
    });
  }

  /* ---------- Hero slider ----------
     WAI-ARIA carousel pattern: rotation pauses on hover, on keyboard focus
     inside, when the tab is hidden, and via the Pause button. Under reduced
     motion it never auto-advances. The fill bar is driven by the same clock
     as the rotation, so it always shows true time-to-next. */
  function initSlider() {
    var root = $('[data-slider]');
    if (!root) return;
    var slides = $$('.slide', root);
    var bars = $$('.slider__bar', root);
    var cards = $$('.hero-card');
    var track = $('.slider__track', root);
    var toggle = $('[data-toggle]', root);
    var n = slides.length;
    if (n < 2) return;

    var DURATION = 7000;
    var index = 0;
    var elapsed = 0;
    var last = null;
    var userPaused = reduce;
    var hover = false, focus = false, hidden = false, offscreen = false;

    function paused() { return userPaused || hover || focus || hidden || offscreen; }

    function setFill(p) {
      var fill = bars[index] && bars[index].querySelector('.slider__fill');
      if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }

    function go(i) {
      index = (i + n) % n;
      elapsed = 0;
      slides.forEach(function (s, j) {
        var on = j === index;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', String(!on));
        if (on) s.removeAttribute('inert'); else s.setAttribute('inert', '');
      });
      cards.forEach(function (c, j) { c.classList.toggle('is-active', j === index); });
      bars.forEach(function (b, j) {
        if (j === index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        b.classList.toggle('is-past', j < index);
        var f = b.querySelector('.slider__fill');
        if (f) f.style.transform = j < index ? '' : 'scaleX(0)';
      });
    }

    function syncToggle() {
      toggle.textContent = userPaused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      // Announce slide changes only when the visitor is driving them.
      track.setAttribute('aria-live', userPaused ? 'polite' : 'off');
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (!paused()) {
        elapsed += dt;
        if (elapsed >= DURATION) go(index + 1);
        setFill(Math.min(elapsed / DURATION, 1));
      }
      window.requestAnimationFrame(tick);
    }

    bars.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    $('[data-prev]', root).addEventListener('click', function () { go(index - 1); });
    $('[data-next]', root).addEventListener('click', function () { go(index + 1); });
    toggle.addEventListener('click', function () { userPaused = !userPaused; syncToggle(); });

    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    root.addEventListener('pointerleave', function () { hover = false; });
    root.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) focus = true; });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) focus = false; });
    document.addEventListener('visibilitychange', function () { hidden = document.hidden; last = null; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { offscreen = !en[0].isIntersecting; }).observe(root);
    }

    root.addEventListener('keydown', function (e) {
      if (!e.target.closest('.slider__controls')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(index - 1); }
    });

    // Horizontal swipe on touch screens.
    var sx = null, sy = null;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
    track.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = sy = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
    });

    go(0);
    syncToggle();
    window.requestAnimationFrame(tick);
  }

  /* ---------- Statute ticker ---------- */
  function initTicker() {
    $$('[data-ticker]').forEach(function (t) {
      var track = $('.ticker__track', t);
      if (!track || reduce) return;
      Array.prototype.slice.call(track.children).forEach(function (li) {
        var c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      });
      var onscreen = true;
      function sync() { t.classList.toggle('is-paused', !onscreen || document.hidden); }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { onscreen = en[0].isIntersecting; sync(); }).observe(t);
      }
      document.addEventListener('visibilitychange', sync);
    });
  }

  function initYear() {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function init() {
    initNav();
    initMasthead();
    initTabs();
    initToc();
    initChecklist();
    initForm();
    initSlider();
    initTicker();
    initReveal();
    initYear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
