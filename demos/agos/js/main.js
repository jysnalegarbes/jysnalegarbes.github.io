/*
  Agos Plumbing & Fire Co. v2: motion + behaviour.

  Motion idea ("a pressure line"): water at rest, then it starts to move.
  - Loader: the drop fills with water as the hero picture really loads.
  - Hero: WebGL waterline reveals the photo, the cursor leaves a current, the
    frame widens to full bleed and the V flattens on scroll (flow-gl.js).
  - Headings: masked line rises. Collages drift on scroll. Counters count.
  - Process: three panels, one open at a time.
  - Services: native scroll-snap carousel + drag with inertia + "Drag" cursor.
  - Band: pressure-dot canvas (dots.js) + project slider.
  - Compliance tiles rise, photo tiles tilt toward the pointer.
  - FAQ accordion, reading sheet (<dialog>), newsletter form with states.

  ?shot          screenshot mode: no loader, no reveals
  ?shot=id       ...and jump to that section (id of the section)
  Reduced motion: no smooth scroll, no WebGL reveal, no reveals, static dots.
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
  var desk = matchMedia('(min-width: 1024px)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var lenis = null;
  var EASE = 'expo.out';

  if (hasGsap) gsap.registerPlugin(ScrollTrigger, SplitText);
  if (animate) root.classList.add('anim');
  if (shot) {
    root.classList.add('is-shot');
    $$('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
  }
  var colPx = function () { return 250 * Math.min(innerWidth, 1920) / 1920; };
  var uPx = function () { return Math.min(innerWidth, 1920) / 1920; };

  /* ---------- Smooth scroll ---------- */
  function initLenis() {
    if (!hasGsap || reduce || shot || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ autoRaf: false, duration: 1.15 });
    lenis.on('scroll', function (l) { ScrollTrigger.update(); onScroll(l.scroll, l.direction); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function lock(on) { if (lenis) (on ? lenis.stop() : lenis.start()); else root.style.overflow = on ? 'hidden' : ''; }
  function scrollToEl(hash) {
    var el = hash === '#top' ? null : $(hash);
    var y = el ? el.getBoundingClientRect().top + scrollY : 0;
    if (lenis) lenis.scrollTo(y, { duration: 1.5 });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- Header ---------- */
  var header = $('[data-header]');
  var lastY = 0;
  function onScroll(y) {
    header.classList.toggle('is-stuck', y > 40);
    var down = y > lastY;
    if (Math.abs(y - lastY) > 6) header.classList.toggle('is-hidden', down && y > 360 && !menuOpen);
    lastY = y;
  }

  var burger = $('[data-burger]'), menu = $('[data-mobile-menu]'), menuOpen = false;
  function setMenu(on) {
    menuOpen = on;
    burger.setAttribute('aria-expanded', String(on));
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    menu.hidden = !on;
    lock(on);
    if (on && animate) gsap.fromTo($$('li', menu).concat($('.btn', menu)), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: EASE });
  }
  burger.addEventListener('click', function () { setMenu(!menuOpen); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  desk.addEventListener('change', function (e) { if (e.matches && menuOpen) setMenu(false); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var hash = a.getAttribute('href');
    if (hash.length < 2) return;
    if (!(hash === '#top' || $(hash))) return;
    e.preventDefault();
    if (menuOpen) setMenu(false);
    scrollToEl(hash);
    history.replaceState(null, '', hash);
  });

  // Active link follows the section in view
  (function spy() {
    var links = $$('[data-spy]');
    var map = {};
    links.forEach(function (l) { map[l.dataset.spy] = l; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('is-active'); });
        var l = map[x.target.id];
        if (l) l.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'about', 'services', 'compliance', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  })();

  /* ---------- Buttons: magnetic pull (desktop pointer only) ---------- */
  function magnetic() {
    if (!animate || !fine.matches) return;
    $$('[data-magnetic]').forEach(function (b) {
      var qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
      var qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.18);
        qy((e.clientY - (r.top + r.height / 2)) * 0.28);
      });
      b.addEventListener('pointerleave', function () { qx(0); qy(0); });
    });
  }

  /* ---------- Loader + intro ---------- */
  var heroGL = null;
  function startLoader() {
    var fill = $('[data-loader-fill]'), count = $('[data-loader-count]');
    var heroImg = $('[data-hero-img]');
    if (!animate) { finish(); return; }
    var prog = { v: 0 };
    function render() { fill.style.transform = 'translateY(' + (100 - prog.v * 100) + '%)'; count.textContent = Math.round(prog.v * 100); }
    var creep = gsap.to(prog, { v: 0.88, duration: 1.8, ease: 'power2.out', onUpdate: render });
    var heroDone = new Promise(function (res) {
      if (heroImg.complete) return res();
      heroImg.addEventListener('load', res); heroImg.addEventListener('error', res);
    });
    var fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    var cap = new Promise(function (r) { setTimeout(r, 2800); });
    Promise.all([heroDone, Promise.race([fonts, cap])]).then(function () {
      creep.kill();
      gsap.to(prog, { v: 1, duration: 0.5, ease: 'power2.inOut', onUpdate: render, onComplete: finish });
    });
  }
  function finish() {
    root.classList.add('is-ready');
    if (shot && params.get('shot')) {
      var el = document.getElementById(params.get('shot'));
      if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY);
    }
    intro();
  }

  function intro() {
    if (!animate) return;
    var title = $('[data-hero-title]');
    var split = SplitText.create(title, { type: 'lines,words', mask: 'lines' });
    var tl = gsap.timeline({ delay: 0.35 });
    tl.from($('.header__bar'), { yPercent: -100, opacity: 0, duration: 0.9, ease: EASE }, 0)
      .from(split.words, { yPercent: 115, duration: 1.1, stagger: 0.07, ease: EASE }, 0.05)
      .from('[data-hero-sub]', { y: 22, opacity: 0, duration: 0.9, ease: EASE }, 0.45)
      .from($$('[data-hero-ctas] .btn'), { y: 24, opacity: 0, duration: 0.9, stagger: 0.09, ease: EASE }, 0.6);
    if (heroGL) tl.add(revealHero, 0.5);
  }

  /* ---------- Hero ---------- */
  var heroFlat = { p: 0 };
  function heroState() {
    var p = heroFlat.p;
    if (heroGL) {
      heroGL.set('dip', (desk.matches ? 0.0577 : 0.075) * (1 - p));
      heroGL.set('rad', 30 * uPx() * (desk.matches ? 1 - p : 0.7));
      heroGL.set('zoom', 1.06 - 0.06 * p);
      heroGL.set('shift', -0.04 * p);
    } else {
      var d = (desk.matches ? 13.4 : 7) * (1 - p);
      $('[data-hero-media]').style.clipPath = 'polygon(0 0,50% ' + d + '%,100% 0,100% 100%,0 100%)';
    }
  }
  function revealHero() {
    return gsap.to(heroGL ? { v: 0 } : {}, {
      v: 1, duration: 2.6, ease: 'power2.inOut',
      onUpdate: function () { if (heroGL) heroGL.set('reveal', this.targets()[0].v); }
    });
  }
  function hero() {
    var media = $('[data-hero-media]'), canvas = $('[data-hero-gl]'), img = $('[data-hero-img]');
    if (!reduce && window.FlowGL) {
      heroGL = new FlowGL(canvas, img.currentSrc || img.src, { reveal: animate ? 0 : 1, maxDpr: desk.matches ? 1.75 : 1.5 });
      heroGL.ready.then(function (ok) {
        if (!ok) { heroGL = null; return; }
        root.classList.add('gl-on');
        heroState();
        if (!animate) heroGL.set('reveal', 1);
      });
    }
    if (!animate) return;
    // widen to full bleed and flatten the V while scrolling past
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', function () {
      gsap.fromTo(media, { marginLeft: 0, marginRight: 0 }, {
        marginLeft: function () { return -colPx(); }, marginRight: function () { return -colPx(); },
        ease: 'none', scrollTrigger: { trigger: media, start: 'top 72%', end: 'top 8%', scrub: 0.5, invalidateOnRefresh: true }
      });
      gsap.to(heroFlat, {
        p: 1, ease: 'none', onUpdate: heroState,
        scrollTrigger: { trigger: media, start: 'top 72%', end: 'top 8%', scrub: 0.5 }
      });
    });
    mm.add('(max-width: 1023.98px)', function () {
      gsap.to(heroFlat, { p: 0.6, ease: 'none', onUpdate: heroState, scrollTrigger: { trigger: media, start: 'top 80%', end: 'bottom 30%', scrub: 0.5 } });
    });
  }

  /* ---------- Reveals ---------- */
  function reveals() {
    if (!animate) return;
    $$('[data-split]').forEach(function (el) {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          el.style.visibility = 'visible';
          return gsap.from(self.lines, {
            yPercent: 112, duration: 1.15, stagger: 0.09, ease: EASE,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
          });
        }
      });
    });
    $$('[data-rise]').forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    $$('[data-rise-group]').forEach(function (g) {
      gsap.to(g.children, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: g, start: 'top 90%', once: true } });
    });
    $$('[data-parallax]').forEach(function (el) {
      var v = parseFloat(el.dataset.parallax) * (desk.matches ? 1.4 : 0.6);
      gsap.fromTo(el, { y: -v }, { y: v, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
    });
  }

  /* ---------- About ---------- */
  function about() {
    var n = $('[data-count]');
    if (!n) return;
    var target = parseInt(n.dataset.count, 10);
    if (!animate) { n.textContent = target; return; }
    var o = { v: 0 };
    n.textContent = '0';
    gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: function () { n.textContent = Math.round(o.v); }, scrollTrigger: { trigger: n, start: 'top 90%', once: true } });
    gsap.from('.about__badge', { scale: 0.7, opacity: 0, rotate: -6, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.about__visual', start: 'top 70%', once: true } });
    gsap.from('.about__main', { clipPath: 'inset(0 0 100% 0 round 30px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.about__visual', start: 'top 80%', once: true } });
    gsap.from('.about__detail', { scale: 0.85, opacity: 0, duration: 1.1, delay: 0.3, ease: EASE, scrollTrigger: { trigger: '.about__visual', start: 'top 70%', once: true } });
  }

  /* ---------- Process panels ---------- */
  function steps() {
    var list = $$('[data-step]');
    if (!list.length) return;
    function open(s) {
      list.forEach(function (x) {
        var on = x === s;
        x.classList.toggle('is-open', on);
        $('.step__btn', x).setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    }
    list.forEach(function (s) {
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && desk.matches) open(s); });
      s.addEventListener('click', function () { open(s); });   // mouse/touch anywhere on the panel; the button is the keyboard + screen-reader control
    });
    if (animate) {
      gsap.from(list, { y: 70, opacity: 0, duration: 1.2, stagger: 0.12, ease: EASE, scrollTrigger: { trigger: '[data-steps]', start: 'top 82%', once: true } });
    }
  }

  /* ---------- Services carousel ---------- */
  function carousel() {
    var car = $('[data-car]'), track = $('[data-car-track]');
    if (!car) return;
    var prev = $('[data-car-prev]'), next = $('[data-car-next]'), bar = $('[data-car-progress]');
    var cursor = $('[data-car-cursor]');
    function stepW() {
      var c = $('[data-svc]');
      return c.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    }
    function sync() {
      var max = car.scrollWidth - car.clientWidth;
      var r = max > 0 ? car.scrollLeft / max : 1;
      bar.style.transform = 'scaleX(' + (0.22 + 0.78 * r).toFixed(3) + ')';
      prev.disabled = car.scrollLeft < 4;
      next.disabled = car.scrollLeft > max - 4;
    }
    prev.addEventListener('click', function () { car.scrollBy({ left: -stepW(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { car.scrollBy({ left: stepW(), behavior: reduce ? 'auto' : 'smooth' }); });
    car.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    car.addEventListener('keydown', function (e) {
      if (e.target !== car) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    sync();

    // mouse drag with inertia (touch uses native scrolling)
    var down = false, sx = 0, sl = 0, vx = 0, lx = 0, moved = 0;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = 0; sx = lx = e.clientX; sl = car.scrollLeft; vx = 0;
      if (hasGsap) gsap.killTweensOf(car);
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) car.classList.add('is-drag');
      car.scrollLeft = sl - dx;
      vx = e.clientX - lx; lx = e.clientX;
    });
    addEventListener('pointerup', function () {
      if (!down) return;
      down = false; car.classList.remove('is-drag');
      if (hasGsap && Math.abs(vx) > 2) gsap.to(car, { scrollLeft: car.scrollLeft - vx * 14, duration: 0.9, ease: 'power3.out' });
    });
    car.addEventListener('click', function (e) { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);

    // "Drag" cursor
    if (cursor && fine.matches && animate) {
      var qx = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3.out' });
      var qy = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3.out' });
      car.addEventListener('pointerenter', function () { gsap.to(cursor, { opacity: 1, scale: 1, duration: 0.4, ease: EASE }); });
      car.addEventListener('pointerleave', function () { gsap.to(cursor, { opacity: 0, scale: 0.4, duration: 0.3 }); });
      car.addEventListener('pointermove', function (e) {
        qx(e.clientX); qy(e.clientY);
        var onCtl = e.target.closest('button, a');
        gsap.to(cursor, { opacity: onCtl ? 0 : 1, duration: 0.2, overwrite: 'auto' });
      });
    }
    if (animate) {
      gsap.from($$('[data-svc]'), { x: 120, opacity: 0, duration: 1.3, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: car, start: 'top 85%', once: true } });
    }
  }

  /* ---------- Dark band: dots + project slider ---------- */
  function band() {
    var cv = $('[data-dots]');
    if (cv && window.DotField) new DotField(cv, { still: reduce });
    var slides = $$('[data-slide]'), no = $('[data-slide-no]');
    var cur = 0, busy = false;
    function go(n) {
      n = (n + slides.length) % slides.length;
      if (n === cur || busy) return;
      var out = slides[cur], inn = slides[n], dir = (n > cur || (cur === slides.length - 1 && n === 0)) ? 1 : -1;
      cur = n;
      no.textContent = ('0' + (n + 1)).slice(-2);
      if (!animate) { slides.forEach(function (s) { s.classList.toggle('is-on', s === inn); }); return; }
      busy = true;
      var tl = gsap.timeline({ onComplete: function () { busy = false; } });
      tl.to(out, { opacity: 0, x: -40 * dir, duration: 0.45, ease: 'power2.in', onComplete: function () { out.classList.remove('is-on'); gsap.set(out, { clearProps: 'all' }); } })
        .add(function () { inn.classList.add('is-on'); }, '>-0.02')
        .fromTo(inn, { opacity: 0, x: 60 * dir }, { opacity: 1, x: 0, duration: 0.9, ease: EASE })
        .from($$('.slide__meta', inn), { y: 16, opacity: 0, duration: 0.7, ease: EASE }, '<0.15');
    }
    $('[data-slide-prev]').addEventListener('click', function () { go(cur - 1); });
    $('[data-slide-next]').addEventListener('click', function () { go(cur + 1); });
    var sl = $('[data-slides]');
    sl.setAttribute('tabindex', '0');
    sl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });
    if (animate) {
      gsap.from('.stat', { y: 40, opacity: 0, duration: 1, stagger: 0.12, ease: EASE, scrollTrigger: { trigger: '.band__side', start: 'top 85%', once: true } });
      gsap.from('.slide.is-on', { y: 30, opacity: 0, duration: 1.1, ease: EASE, scrollTrigger: { trigger: '.slides', start: 'top 85%', once: true } });
    }
  }

  /* ---------- Compliance mosaic ---------- */
  function mosaic() {
    var tiles = $$('[data-tile]');
    if (!tiles.length) return;
    if (animate) {
      gsap.from(tiles, {
        y: 80, opacity: 0, rotateX: -10, duration: 1.2, ease: EASE, clearProps: 'transform,opacity',
        stagger: { each: 0.07, from: 'start' }, scrollTrigger: { trigger: '[data-mosaic]', start: 'top 82%', once: true }
      });
      $$('.tile--img img').forEach(function (im) {
        gsap.from(im, { scale: 1.3, duration: 1.8, ease: EASE, scrollTrigger: { trigger: im, start: 'top 90%', once: true } });
      });
    }
    if (!fine.matches || reduce) return;
    $$('.tile--img').forEach(function (t) {
      t.style.transition = 'transform 0.5s cubic-bezier(.16,1,.3,1)';
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2) + 'deg');
        t.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 9).toFixed(2) + 'deg');
      });
      t.addEventListener('pointerleave', function () { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- FAQ ---------- */
  function faq() {
    var items = $$('.acc__item');
    items.forEach(function (it) {
      var b = $('.acc__btn', it);
      b.addEventListener('click', function () {
        var open = !it.classList.contains('is-open');
        items.forEach(function (x) { x.classList.remove('is-open'); $('.acc__btn', x).setAttribute('aria-expanded', 'false'); });
        it.classList.toggle('is-open', open);
        b.setAttribute('aria-expanded', String(open));
        if (lenis) setTimeout(function () { ScrollTrigger.refresh(); }, 650);
      });
    });
    if (animate) gsap.from(items, { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: EASE, scrollTrigger: { trigger: '[data-acc]', start: 'top 85%', once: true } });
  }

  /* ---------- Notes ---------- */
  function notes() {
    if (!animate) return;
    gsap.from($$('[data-note]'), { y: 70, opacity: 0, duration: 1.2, stagger: 0.12, ease: EASE, scrollTrigger: { trigger: '.notes__grid', start: 'top 85%', once: true } });
  }

  /* ---------- Reading sheet (service details + field notes) ---------- */
  var CHECK = '<svg aria-hidden="true"><use href="#i-check" /></svg>';
  var SHEETS = {
    plumbing: {
      kicker: 'Service', title: 'Sanitary plumbing systems',
      paras: ['Water in, waste out, and nothing leaking in between. We plan, install and test the plumbing of new buildings and major fit-outs, under a licensed master plumber.'],
      list: ['Cold and hot water supply, tanks and risers', 'Drainage, waste and vent stacks', 'Fixtures, fittings and sanitary rooms', 'Pressure testing and disinfection before handover']
    },
    sprinklers: {
      kicker: 'Service', title: 'Fire sprinklers and standpipes',
      paras: ['Automatic sprinklers and standpipes are the part of a building you hope never to use, so they have to be right the first time. We design, install and test them to the Fire Code.'],
      list: ['Wet and dry pipe sprinkler systems', 'Standpipes, hose cabinets and fire department connections', 'Hydrostatic testing of every line before it is covered', 'As-built drawings and test records for inspection']
    },
    alarm: {
      kicker: 'Service', title: 'Fire alarm and detection',
      paras: ['Detection that warns early and reports clearly. We install the devices, wire the panel, and commission the whole system with the building owner.'],
      list: ['Smoke and heat detection', 'Alarm panels and notification devices', 'Zone-by-zone testing and logging', 'Inspection and service plans']
    },
    pumps: {
      kicker: 'Service', title: 'Pumps and water supply',
      paras: ['Pressure and flow come from the pump room. We build and maintain booster, fire and transfer pump sets, tanks and controls, so the water is there when it is needed.'],
      list: ['Booster and transfer pump sets', 'Fire pump rooms and controls', 'Tanks, valves and manifolds', 'Scheduled inspection and emergency call-outs']
    },
    'note-test': {
      kicker: 'Field note · 3 min read', title: 'Why we pressure-test before the ceiling closes',
      paras: [
        'A pipe joint that weeps behind a finished ceiling is expensive to find and worse to repair. So every line we install is filled, pressurised and watched before any board goes up.',
        'The test is simple: pressurise to the specified value, hold it for the required time and walk the run. A gauge that holds steady is the result we want. If it drops, we find the joint while it is still in reach.',
        'The reading, the date and the line it covers go into the test record. That record goes into your handover folder, and it is the first thing an inspector asks to see.'
      ]
    },
    'note-ceiling': {
      kicker: 'Field note · 3 min read', title: 'Plumbing and sprinklers share the ceiling, so plan them together',
      paras: [
        'Drain lines need a fall. Sprinkler mains need clear runs and spacing. Both want the same few hundred millimetres above the corridor.',
        'When two crews plan separately, one of them ends up cutting and re-routing on site. When one team draws both on a single coordinated set, the conflicts show up on paper, where moving a line costs nothing.',
        'That is the practical reason we run plumbing and fire protection together: one drawing set, one sequence, fewer surprises in the ceiling.'
      ]
    },
    'note-handover': {
      kicker: 'Field note · 2 min read', title: 'What a good handover folder contains',
      paras: [
        'The folder you receive at handover is what your maintenance team and your inspector will rely on for years.',
        'It should hold the as-built drawings, the test records for each system, the equipment data sheets, the commissioning sign-offs and a clear contact for service.',
        'If something is missing at handover, it is far easier to ask for it then than three years later. We build the folder as the job progresses, not in the last week.'
      ]
    }
  };

  function sheet() {
    var dlg = $('[data-dialog]');
    if (!dlg) return;
    var closing = false;
    function fill(id) {
      var d = SHEETS[id];
      $('[data-sheet-kicker]', dlg).textContent = d.kicker;
      $('[data-sheet-title]', dlg).textContent = d.title;
      var body = $('[data-sheet-body]', dlg);
      body.innerHTML = '';
      d.paras.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; body.appendChild(p); });
      if (d.list) {
        var ul = document.createElement('ul');
        d.list.forEach(function (t) { var li = document.createElement('li'); li.innerHTML = CHECK; li.appendChild(document.createTextNode(t)); ul.appendChild(li); });
        body.appendChild(ul);
      }
      $('.sheet__panel', dlg).scrollTop = 0;
    }
    function open(id) {
      if (!SHEETS[id] || dlg.open) return;
      fill(id);
      dlg.showModal();
      lock(true);
      requestAnimationFrame(function () { requestAnimationFrame(function () { dlg.classList.add('is-in'); }); });
    }
    function close(after) {
      if (!dlg.open || closing) return;
      closing = true;
      dlg.classList.remove('is-in');
      setTimeout(function () { dlg.close(); lock(false); closing = false; if (after) after(); }, reduce ? 0 : 650);
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-sheet]');
      if (t) { e.preventDefault(); open(t.dataset.sheet); }
    });
    $('[data-sheet-close]', dlg).addEventListener('click', function () { close(); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    $('[data-sheet-cta]', dlg).addEventListener('click', function (e) { e.preventDefault(); close(function () { scrollToEl('#contact'); }); });
  }

  /* ---------- Newsletter / quote form ---------- */
  function form() {
    var f = $('[data-news]');
    if (!f) return;
    var input = $('input', f), msg = $('[data-news-msg]', f);
    function say(t, ok) { msg.textContent = t; msg.classList.toggle('is-ok', !!ok); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      input.removeAttribute('aria-invalid');
      if (!v) { input.setAttribute('aria-invalid', 'true'); say('Enter your email address first.'); input.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { input.setAttribute('aria-invalid', 'true'); say('That does not look like an email address. Check it and try again.'); input.focus(); return; }
      say('Thanks. This is a demo website, so nothing was sent.', true);
      f.reset();
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initLenis();
    if (lenis && !shot) lenis.stop();
    hero();
    reveals();
    about();
    steps();
    carousel();
    band();
    mosaic();
    faq();
    notes();
    sheet();
    form();
    magnetic();
    onScroll(scrollY);
    if (!lenis) addEventListener('scroll', function () { onScroll(scrollY); }, { passive: true });
    startLoader();
    // lenis starts once the loader is gone
    var wait = setInterval(function () { if (root.classList.contains('is-ready')) { clearInterval(wait); if (lenis) lenis.start(); } }, 120);
    addEventListener('load', function () { if (hasGsap) ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
