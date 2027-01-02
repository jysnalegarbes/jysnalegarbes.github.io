/*
  The cutting mat's printed marks on /from-the-reels/: rulers down both sides,
  angle guides, a rotary circle, and a cursor that measures (drag on empty mat
  for the size of a box). On the "mat" look it draws only when something changes. The "uv"
  look (on trial) lights the same marks up and adds a lamp, drifting specks, a
  cursor trail and tap rings, at 30 fps. Values: config/reels-bg.json (?tweak). The other backgrounds tried:
  lab/portfolio/site/10-reels-backgrounds.
*/
import saved from '../config/reels-bg.json';

export function mountReelsBg(page: HTMLElement) {
  const cfg = { ...saved };
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const canvas = document.createElement('canvas');
  canvas.className = 'rp-bg';
  canvas.setAttribute('aria-hidden', 'true');
  page.append(canvas);
  const c = canvas.getContext('2d');
  if (!c) return;

  const mouse = { x: -999, y: -999 };
  let drag: { x: number; y: number } | null = null;
  let w = 0, h = 0, scale = 1;
  let drawn = still.matches ? 1 : 0; // the marks draw themselves in once

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    scale = Math.min(devicePixelRatio, 2);
    canvas.width = w * scale;
    canvas.height = h * scale;
  };

  // UV Mat: soft dots made once and stamped, far cheaper than a canvas blur
  const dot = (rgb: string) => {
    const el = document.createElement('canvas');
    el.width = el.height = 64;
    const g = el.getContext('2d')!;
    const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, `rgba(${rgb}, 1)`);
    fade.addColorStop(0.18, `rgba(${rgb}, 0.55)`);
    fade.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);
    return el;
  };
  const lamp = dot('30, 190, 110');
  const dots = [dot('57, 255, 106'), dot('200, 255, 77'), dot('61, 255, 197'), dot('170, 255, 205')];
  // Fixed places from the index, so a speck's position depends only on the time
  const rand = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  let trail: { x: number; y: number; t: number }[] = [];
  let taps: { x: number; y: number; t: number }[] = [];

  const glowing = (now: number) => {
    const t = still.matches ? 0 : now / 1000;
    c.globalCompositeOperation = 'lighter';
    // The lamp: at the cursor, or swinging slowly across the top on a phone
    const lx = mouse.x < 0 ? w * (0.5 + 0.32 * Math.sin(t * 0.35)) : mouse.x;
    const ly = mouse.x < 0 ? h * (0.3 + 0.12 * Math.sin(t * 0.52)) : mouse.y;
    const size = Math.max(420, Math.min(w, h) * 1.1);
    c.globalAlpha = Math.min(1, 0.34 * cfg.uvGlow);
    c.drawImage(lamp, lx - size / 2, ly - size / 2, size, size);
    // Specks that fluoresce, brighter under the lamp
    const count = Math.round((w < 700 ? 26 : 60) * cfg.uvDust);
    for (let i = 0; i < count; i++) {
      const depth = 0.3 + rand(i, 3) * 0.7;
      const x = rand(i, 1) * w + Math.sin(t * 0.4 + i) * 18;
      const y = (((rand(i, 2) * h - t * 14 * depth - scrollY * 0.25 * depth) % h) + h) % h;
      const near = Math.max(0, 1 - Math.hypot(x - lx, y - ly) / (size / 2));
      const r = 5 + depth * 9 + near * 6;
      c.globalAlpha = Math.min(1, (0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2)) + near * 0.45) * cfg.uvGlow);
      c.drawImage(dots[i % dots.length], x - r, y - r, r * 2, r * 2);
    }
    // The cursor paints light that fades
    trail = trail.filter((p) => now - p.t < 650);
    c.lineCap = 'round';
    c.strokeStyle = '#39ff6a';
    for (let i = 1; i < trail.length; i++) {
      const left = 1 - (now - trail[i].t) / 650;
      for (const [wide, alpha] of [[14, 0.16], [3, 0.9]]) {
        c.lineWidth = wide * left;
        c.globalAlpha = Math.min(1, alpha * left * cfg.uvTrail);
        c.beginPath();
        line(trail[i - 1].x, trail[i - 1].y - scrollY, trail[i].x, trail[i].y - scrollY);
        c.stroke();
      }
    }
    // A tap leaves a ring of light (phones have no cursor)
    taps = taps.filter((p) => now - p.t < 700);
    for (const p of taps) {
      const k = (now - p.t) / 700;
      for (const [wide, alpha] of [[14, 0.18], [2.5, 0.9]]) {
        c.lineWidth = wide;
        c.strokeStyle = '#c8ff4d';
        c.globalAlpha = Math.min(1, alpha * (1 - k) * cfg.uvTrail);
        c.beginPath();
        c.arc(p.x, p.y - scrollY, 8 + 70 * (1 - (1 - k) ** 3), 0, Math.PI * 2);
        c.stroke();
      }
    }
    c.globalCompositeOperation = 'source-over';
    c.lineCap = 'butt';
  };

  const tag = (text: string, x: number, y: number) => {
    c.font = "700 11px 'Archivo Variable', sans-serif";
    const wide = c.measureText(text).width + 14;
    const left = Math.min(x, w - wide - 4), top = Math.min(y, h - 24);
    c.globalAlpha = 1;
    c.fillStyle = '#141918';
    c.beginPath();
    c.roundRect(left, top, wide, 20, 10);
    c.fill();
    c.fillStyle = '#2fe04c';
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText(text, left + 7, top + 10.5);
  };

  const line = (x1: number, y1: number, x2: number, y2: number) => {
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
  };

  const draw = () => {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, w, h);
    const look = root.dataset.rpLook ?? 'mat';
    const uv = look === 'uv';
    if (look !== 'mat' && !uv) return;
    if (uv) glowing(performance.now());

    // Strokes the current path: plain ink on the mat, a lit tube under UV
    const paint = (alpha: number, neon: string) => {
      if (!uv) {
        c.globalAlpha = alpha * cfg.marks;
        c.stroke();
        return;
      }
      c.strokeStyle = neon;
      c.globalAlpha = Math.min(1, 0.17 * cfg.marks * cfg.uvGlow);
      c.lineWidth = 6;
      c.stroke();
      c.globalAlpha = Math.min(1, alpha * 2.4 * cfg.marks);
      c.lineWidth = 1.2;
      c.stroke();
    };

    const style = getComputedStyle(page);
    const ink = style.getPropertyValue('--text').trim(), key = style.getPropertyValue('--key').trim();
    const grown = 1 - (1 - drawn) ** 3;
    const narrow = w < 700;
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = 1;
    c.font = "700 10px 'Archivo Variable', sans-serif";
    c.textBaseline = 'middle';

    // Rulers on both edges; they scroll with the page, like the grid under them
    c.beginPath();
    for (let v = Math.floor(scrollY / 8) * 8; v < scrollY + h * grown; v += 8) {
      const y = Math.round(v - scrollY) + 0.5, len = v % 40 ? (narrow ? 4 : 6) : narrow ? 8 : 14;
      line(0, y, len, y);
      line(w, y, w - len, y);
    }
    paint(0.34, '#39ff6a');
    if (!narrow) {
      c.globalAlpha = Math.min(1, (uv ? 0.85 : 0.34) * cfg.marks);
      if (uv) c.fillStyle = '#39ff6a';
      for (let v = Math.max(200, Math.ceil(scrollY / 200) * 200); v < scrollY + h * grown; v += 200) {
        c.textAlign = 'left';
        c.fillText(String(v / 40), 19, v - scrollY);
        c.textAlign = 'right';
        c.fillText(String(v / 40), w - 19, v - scrollY);
      }
    }
    c.textAlign = 'left';

    // Angle guides from the bottom corners, and the rotary circle top right
    if (uv) c.fillStyle = '#3dffc5';
    const reach = Math.min(w, h) * 0.75 * grown;
    for (const [cx, way] of [[0, 1], [w, -1]]) {
      for (const deg of [30, 45, 60]) {
        const a = (deg * Math.PI) / 180, x = cx + way * Math.cos(a) * reach, y = h - Math.sin(a) * reach;
        c.beginPath();
        line(cx, h, x, y);
        paint(0.17, '#3dffc5');
        c.globalAlpha = Math.min(1, (uv ? 0.8 : 0.17) * cfg.marks);
        if (!narrow) c.fillText(`${deg}°`, x + way * 4 - (way < 0 ? 18 : 0), y - 6);
      }
    }
    const ring = { x: w * 0.91, y: 180 - scrollY * 0.3, r: Math.min(130, w * 0.18) };
    for (const k of [1, 0.66, 0.33]) {
      c.beginPath();
      c.arc(ring.x, ring.y, ring.r * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * grown);
      paint(0.17, '#c8ff4d');
    }
    c.beginPath();
    for (let i = 0; i < 24 * grown; i++) {
      const a = (i * Math.PI) / 12, end = ring.r + (i % 3 ? 6 : 12);
      line(ring.x + Math.cos(a) * ring.r, ring.y + Math.sin(a) * ring.r, ring.x + Math.cos(a) * end, ring.y + Math.sin(a) * end);
    }
    paint(0.17, '#c8ff4d');
    c.lineWidth = 1;

    if (mouse.x < 0) return;
    // The cursor measures: guides out to the rulers, in mat squares
    c.strokeStyle = key;
    c.globalAlpha = 0.7;
    c.setLineDash([5, 5]);
    c.beginPath();
    line(0, mouse.y + 0.5, w, mouse.y + 0.5);
    line(mouse.x + 0.5, 0, mouse.x + 0.5, h);
    c.stroke();
    c.setLineDash([]);
    const squares = (v: number) => (v / 40).toFixed(1);
    if (!drag) return tag(`${squares(mouse.x)}, ${squares(mouse.y + scrollY)}`, mouse.x + 14, mouse.y + 14);
    // Press and drag on empty mat: a selection with its size
    const top = drag.y - scrollY;
    c.fillStyle = key;
    c.globalAlpha = 0.12;
    c.fillRect(drag.x, top, mouse.x - drag.x, mouse.y - top);
    c.globalAlpha = 1;
    c.lineWidth = 2;
    c.strokeRect(drag.x, top, mouse.x - drag.x, mouse.y - top);
    tag(`${squares(Math.abs(mouse.x - drag.x))} × ${squares(Math.abs(mouse.y - top))}`, mouse.x + 12, mouse.y + 12);
  };

  let queued = false;
  const later = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };

  // UV moves by itself: 30 fps, resting while a dialog (the game room) covers the page
  let running = false, shown = 0;
  const alive = () => root.dataset.rpLook === 'uv' && !still.matches;
  const tick = (now: number) => {
    if (!alive()) {
      running = false;
      return;
    }
    if (now - shown >= 31 && !document.querySelector('dialog[open]')) {
      shown = now;
      draw();
    }
    requestAnimationFrame(tick);
  };
  const wake = () => {
    if (running || !alive()) return;
    running = true;
    requestAnimationFrame(tick);
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (alive()) trail.push({ x: e.clientX, y: e.clientY + scrollY, t: performance.now() });
    later();
  }, { passive: true });
  root.addEventListener('pointerleave', () => {
    mouse.x = mouse.y = -999;
    later();
  });
  addEventListener('pointerdown', (e) => {
    if (alive()) taps.push({ x: e.clientX, y: e.clientY + scrollY, t: performance.now() });
    if (e.pointerType !== 'mouse' || e.button || still.matches || (e.target as Element).closest('a, button, input, pre, code, p, h1, h2, h3, .rp-card, dialog')) return;
    drag = { x: e.clientX, y: e.clientY + scrollY };
    e.preventDefault(); // no text selection while measuring
  });
  addEventListener('pointerup', () => {
    drag = null;
    later();
  });
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', () => {
    resize();
    draw();
  });
  // Straight away, so the background switch's wipe shows the right picture
  new MutationObserver(() => {
    draw();
    wake();
  }).observe(root, { attributeFilter: ['data-rp-look'] });

  resize();
  draw();
  wake();
  let from = 0;
  const intro = (now: number) => {
    from ||= now;
    drawn = Math.min(1, (now - from) / 1000 / (cfg.draw || 0.01));
    draw();
    if (drawn < 1) requestAnimationFrame(intro);
  };
  if (drawn < 1) requestAnimationFrame(intro);

  if (new URLSearchParams(location.search).has('tweak')) {
    import('./config-pane').then(({ mountConfigPane }) =>
      mountConfigPane({
        title: 'Cutting mat', settings: cfg, saved: { ...saved }, saveUrl: '/__reels-bg', onChange: draw, side: 'left',
        build: (pane) => {
          pane.addBinding(cfg, 'marks', { min: 0, max: 2.5, step: 0.05 });
          pane.addBinding(cfg, 'draw', { min: 0, max: 4, step: 0.1, label: 'draw-in s' });
          pane.addBinding(cfg, 'uvGlow', { min: 0, max: 2, step: 0.05, label: 'UV glow' });
          pane.addBinding(cfg, 'uvDust', { min: 0, max: 3, step: 0.1, label: 'UV specks' });
          pane.addBinding(cfg, 'uvTrail', { min: 0, max: 1.5, step: 0.05, label: 'UV trail' });
        },
      }),
    );
  }
}
