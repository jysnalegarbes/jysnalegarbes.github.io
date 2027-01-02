/*
  DotField: the dark band's texture. A grid of dots that swell and fade like
  pressure across a pipe: slow noise sets the baseline, the cursor raises the
  pressure (dots grow and warm to copper) and it relaxes again when it leaves.
  2D canvas, ~30 fps, paused off-screen and in hidden tabs. Static with reduced motion.
*/
(function () {
  'use strict';

  function DotField(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var gap = opts.gap || 26, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0, h = 0, cols = 0, rows = 0;
    var ptr = { x: -999, y: -999, a: 0 };
    var visible = false, running = false, last = 0, t = 0;
    var still = !!opts.still, settle = 5;   // seconds of ambient drift, then it rests until the pointer returns

    function resize() {
      var r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / gap) + 1; rows = Math.ceil(h / gap) + 1;
      draw();
    }

    function noise(x, y, tt) {
      return 0.5 + 0.25 * Math.sin(x * 0.011 + tt * 0.5) + 0.25 * Math.sin(y * 0.014 - tt * 0.4 + x * 0.004);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var j = 0; j < rows; j++) {
        for (var i = 0; i < cols; i++) {
          var x = i * gap + (j % 2 ? gap / 2 : 0), y = j * gap;
          var n = noise(x, y, t);
          var dx = x - ptr.x, dy = y - ptr.y;
          var near = ptr.a * Math.exp(-(dx * dx + dy * dy) / 26000);
          // vignette so the dots dissolve toward the band's edges
          var ex = Math.min(x, w - x) / (w * 0.22), ey = Math.min(y, h - y) / (h * 0.3);
          var edge = Math.min(1, ex) * Math.min(1, ey);
          var r = (1.1 + n * 2.4 + near * 4.2) * edge;
          if (r < 0.35) continue;
          var a = (0.07 + n * 0.1) * edge + near * 0.7;
          ctx.fillStyle = near > 0.08 ? 'rgba(232,149,90,' + Math.min(1, a + 0.1) + ')' : 'rgba(255,255,255,' + a + ')';
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
        }
      }
    }

    function frame(now) {
      running = false;
      if (!visible || document.hidden) return;
      var dt = Math.min(Math.max((now - last) / 1000, 0), 0.1);
      if (now - last < 32) { schedule(); return; }
      last = now;
      if (settle > 0) { settle -= dt; t += dt; }
      ptr.a *= Math.pow(0.12, dt);
      draw();
      if (settle > 0 || ptr.a > 0.004) schedule();
    }
    function schedule() { if (!running && !still) { running = true; requestAnimationFrame(frame); } }

    canvas.parentElement.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.a = Math.min(1, ptr.a + 0.35);
      last = performance.now(); schedule();
    }, { passive: true });

    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) { settle = 5; last = performance.now(); schedule(); } }).observe(canvas);
    new ResizeObserver(resize).observe(canvas);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = performance.now(); schedule(); } });
    resize();
  }

  window.DotField = DotField;
})();
