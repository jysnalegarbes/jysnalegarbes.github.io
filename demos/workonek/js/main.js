/*
  Workonek v2: behaviour and motion.
  Header (hides on scroll down, active link, mobile menu), hero headline split,
  scroll reveals, hero photo that settles as it scrolls, parallax photos,
  inquiry form checks, headcount stepper, newsletter, toast.

  ?shot      screenshot mode: no smooth scroll, no reveals
  ?shot=id   ...and jump to that section
*/
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);
  var shot = params.has('shot');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText);
  var animate = hasGsap && !reduce && !shot;
  var desktop = matchMedia('(min-width: 1024px)');
  var lenis = null;
  var EASE = 'expo.out';

  if (shot) { root.classList.add('is-shot'); $$('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; }); }
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- Toast ---------- */
  var toastEl = $('[data-toast-el]'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toast]');
    if (!t) return;
    e.preventDefault(); toast(t.getAttribute('data-toast'));
  });

  /* ---------- Smooth scroll + anchors ---------- */
  if (window.Lenis && !reduce && !shot) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-toast')) return;
    var id = a.getAttribute('href').slice(1);
    var target = id === 'top' || !id ? 0 : document.getElementById(id);
    if (target === null) return;
    e.preventDefault();
    setMenu(false);
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: target === 0 ? 0 : -(desktop.matches ? 100 : 80) });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (id) history.replaceState(null, '', '#' + id);
  });

  /* ---------- Header ---------- */
  var header = $('[data-header]'), burger = $('[data-burger]'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    burger.innerHTML = '<svg aria-hidden="true"><use href="#' + (open ? 'i-close' : 'i-menu') + '"/></svg>';
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var lastY = 0;
  addEventListener('scroll', function () {
    var y = scrollY;
    var hide = y > 400 && y > lastY + 4 && !nav.classList.contains('is-open');
    if (y < lastY - 4 || y < 400) hide = false;
    if (Math.abs(y - lastY) > 4) header.classList.toggle('is-hidden', hide);
    lastY = y;
  }, { passive: true });

  var ids = ['top', 'about', 'services', 'industries', 'careers', 'blog', 'contact'];
  var links = {}; $$('[data-nav]').forEach(function (a) { links[a.getAttribute('data-nav')] = a; });
  function spy() {
    var cur = 'top', line = innerHeight * 0.4;
    ids.forEach(function (id) {
      var el = id === 'top' ? null : document.getElementById(id);
      if (el && el.getBoundingClientRect().top < line) cur = id;
    });
    Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-active', k === cur); });
  }
  addEventListener('scroll', spy, { passive: true }); spy();

  /* ---------- Inquiry form ---------- */
  var form = $('[data-form]');
  if (form) {
    var status = $('[data-form-status]', form);
    var hc = $('input[name="headcount"]', form);
    $$('[data-step]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        hc.value = Math.max(1, (parseInt(hc.value, 10) || 1) + parseInt(b.getAttribute('data-step'), 10));
      });
    });
    function bad(f, on) { f.closest('.field').classList.toggle('is-bad', on); f.setAttribute('aria-invalid', on ? 'true' : 'false'); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      $$('[required]', form).forEach(function (f) {
        var v = f.value.trim(), good = !!v && (f.type !== 'email' || /^\S+@\S+\.\S+$/.test(v));
        bad(f, !good); if (!good) { ok = false; first = first || f; }
      });
      if (!ok) { status.textContent = 'Please complete the highlighted fields.'; first.focus(); return; }
      status.textContent = 'Thank you. This is a design demo, so nothing was sent.';
      form.reset(); hc.value = 1;
    });
    $$('input, textarea', form).forEach(function (f) { f.addEventListener('input', function () { bad(f, false); }); });
  }
  var news = $('[data-news]');
  if (news) news.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = $('input', news);
    if (!/^\S+@\S+\.\S+$/.test(f.value.trim())) { toast('Please enter a valid email address.'); f.focus(); return; }
    toast('Thanks for subscribing. This is a demo, so nothing was saved.'); news.reset();
  });

  /* ---------- Motion ---------- */
  function go() {
    root.classList.add('is-ready');
    if (!animate) return;
    root.classList.add('is-animated');

    // Hero: headline rises line by line, then the rest, then the photo settles
    var title = $('[data-split]');
    var split = new SplitText(title, { type: 'lines', linesClass: 'line' });
    var tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.from(split.lines, { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.1)
      .to('.hero [data-rise]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.35)
      .from('.hero__photo', { y: 80, opacity: 0, duration: 1.4 }, 0.5);

    gsap.to('.hero__photo img', {
      scale: 1.0, yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero__photo', start: 'top 85%', end: 'bottom 20%', scrub: true }
    });
    gsap.fromTo('.hero__photo img', { scale: 1.16 }, {
      scale: 1, ease: 'none', scrollTrigger: { trigger: '.hero__photo', start: 'top 95%', end: 'center 35%', scrub: true }
    });

    // Generic reveals
    $$('[data-rise]').forEach(function (el) {
      if (el.closest('.hero')) return;
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    // Headings split on scroll
    $$('.h2').forEach(function (h) {
      if (h.closest('.hero')) return;
      var s = new SplitText(h, { type: 'lines', linesClass: 'line' });
      gsap.from(s.lines, { yPercent: 105, duration: 1.2, stagger: 0.09, ease: EASE, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    // Parallax photos in the story
    $$('[data-parallax]').forEach(function (img) {
      gsap.fromTo(img, { y: -parseFloat(img.dataset.parallax) }, {
        y: parseFloat(img.dataset.parallax), ease: 'none',
        scrollTrigger: { trigger: '.story__photos', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    // Ticker speeds with the scroll
    var track = $('[data-ticker]');
    if (track) {
      var tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 40, repeat: -1 });
      track.style.animation = 'none';
      ScrollTrigger.create({ onUpdate: function (s) { gsap.to(tween, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 600, 5) * (s.direction || 1), duration: 0.4, overwrite: true }); } });
    }
  }

  function jump() {
    var id = params.get('shot'); if (!shot || !id) return;
    var el = document.getElementById(id);
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 90);
  }

  function start() {
    if (shot) { go(); setTimeout(jump, 150); return; }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
