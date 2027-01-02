/*
  Background options for /from-the-reels/, after the LAGOON hero (its colours,
  floating lamps, petals and water), hand-written: no three.js.
  Picked by URL while they are options: ?bg=lamps | water | lagoon (&tweak).
  For the cutting mat itself: ?bg=measure | offcuts.
  Without ?bg nothing is added. Values: config/reels-bg.json.
*/
import saved from '../config/reels-bg.json';

type Mode = 'lamps' | 'water' | 'lagoon' | 'measure' | 'offcuts';
type Cfg = typeof saved;

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

const NOISE = `
  precision highp float;
  uniform vec2 res; uniform float t, waves; uniform vec3 drops[6];
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a*n(p); p *= 2.03; a *= .5; } return s; }
  // Rings spreading from where the cursor touched the water (xy in pixels, z = age in s)
  float rings(vec2 px){
    float s = 0.;
    for (int i = 0; i < 6; i++) {
      float age = drops[i].z, d = distance(px, drops[i].xy) - age * 150.;
      s += sin(d * .11) * exp(-d*d / 1400.) * max(0., 1. - age / 1.8);
    }
    return s;
  }
`;

// Water only: light lines over whatever look the page has
const WATER = NOISE + `
  uniform vec3 tint;
  void main(){
    vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
    vec2 p = px / 210.;
    float r = rings(px);
    vec2 w = vec2(fbm(p + vec2(t*.07, t*.04)), fbm(p.yx + vec2(3.1 - t*.05, t*.06))) * 2.2 * waves + r*.25;
    float c = 1. - abs(n(p*1.7 + w + t*.05) - n(p*1.7 - w.yx - t*.04));
    float light = pow(clamp(c, 0., 1.), 9.) * .2 + max(r, 0.) * .28;
    gl_FragColor = vec4(tint * light, light);
  }
`;

// The whole scene: sunset sky, limestone karsts and the lagoon that mirrors them
const LAGOON = NOISE + `
  uniform float horizon, clouds, night;
  const vec2 SUN = vec2(.62, .09);
  vec3 sky(vec2 q){
    float y = max(q.y, 0.);
    vec3 c = mix(vec3(1., .50, .28), vec3(.90, .37, .42), smoothstep(0., .12, y));
    c = mix(c, vec3(.40, .20, .45), smoothstep(.08, .30, y));
    c = mix(c, vec3(.09, .08, .23), smoothstep(.26, .62, y));
    float asp = res.x / res.y, d = distance(vec2(q.x * asp, q.y), vec2(SUN.x * asp, SUN.y));
    c += vec3(1., .55, .22) * exp(-d*7.) * .5 * (1. - night) + vec3(1., .85, .6) * smoothstep(.038, .032, d) * (1. - night);
    vec2 p = vec2(q.x * asp * 2.2 + t*.008, q.y * 14.);
    float cl = smoothstep(.48, .80, fbm(p + fbm(p*1.7))) * smoothstep(.02, .10, y) * (1. - smoothstep(.34, .58, y));
    c = mix(c, mix(vec3(.45, .17, .33), vec3(1.15, .60, .40), exp(-d*3.)), cl * clouds);
    return c;
  }
  // One karst: a tall dome with a ragged jungle crown
  float karst(vec2 q, float x, float half_, float tall){
    float asp = res.x / res.y;
    float u = (q.x - x) * asp / half_;
    u += (fbm(vec2(q.y * 22., x * 40.)) - .5) * .5;
    float top = tall * pow(max(0., 1. - u*u*u*u), .5) + (fbm(vec2(q.x * asp * 34., x * 9.)) - .5) * .06;
    return step(q.y, top) * step(abs(u), 1.);
  }
  vec3 land(vec2 q){
    vec3 c = sky(q);
    float far = max(karst(q, .40, .11, .13), karst(q, .72, .13, .16));
    c = mix(c, vec3(.56, .25, .42), far * .85);
    float near = max(max(karst(q, .04, .24, .36), karst(q, .19, .11, .22)), max(karst(q, .96, .22, .33), karst(q, .84, .09, .17)));
    float rock = fbm(vec2(q.x * res.x / res.y * 60., q.y * 14.));
    vec3 stone = mix(vec3(.17, .08, .19), vec3(.34, .15, .27), rock);
    stone = mix(stone, vec3(.09, .10, .11), smoothstep(.55, .75, fbm(q * vec2(res.x / res.y, 1.) * 30.) + q.y * .5));
    return mix(c, stone, near);
  }
  void main(){
    vec2 uv = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res;
    float above = horizon - uv.y;
    vec3 c;
    if (above >= 0.) c = land(vec2(uv.x, above));
    else {
      float depth = -above / (1. - horizon);
      vec2 px = uv * res;
      // Ripples are small near the horizon and wide up close
      vec2 p = vec2((uv.x - .5) * res.x / res.y / (depth + .16), 1. / (depth + .07));
      float a = fbm(p * vec2(2.2, 2.6) + vec2(t*.10, t*.55)) - .5, b = fbm(p * vec2(3.1, 4.4) - vec2(t*.13, t*.35)) - .5;
      float r = rings(px);
      vec2 q = vec2(uv.x + (a * .05 * waves + r * .008) * (.3 + depth), -above * .9 + (b * .09 * waves + r * .012) * depth);
      c = land(vec2(q.x, max(q.y, 0.)));
      c = mix(c * .82, vec3(.05, .14, .18), smoothstep(0., 1., depth) * .72);
      float path = exp(-pow((uv.x - SUN.x) * 7. / (.4 + depth), 2.));
      c += vec3(1., .70, .45) * path * smoothstep(.16, .34, a - b * .8) * 1.3 * (1. - night * .75);
      c += vec3(1., .62, .55) * max(r, 0.) * .10;
    }
    c = mix(c, c * vec3(.26, .30, .55) + vec3(.012, .016, .05), night);
    if (above >= 0.) {
      vec2 s = floor(gl_FragCoord.xy / 2.);
      float star = step(.9975, h(s)) * (.6 + .4 * sin(t * 2. + h(s + 9.) * 6.3));
      c += vec3(star) * night * smoothstep(.16, .4, above);
    }
    gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - .5) / 255., 1.);
  }
`;

export function mountReelsBg(page: HTMLElement) {
  const params = new URLSearchParams(location.search);
  const mode = params.get('bg') as Mode | null;
  const cfg: Cfg = { ...saved };
  if (params.has('tweak')) pane(cfg, mode, () => redraw());
  if (!mode || !['lamps', 'water', 'lagoon', 'measure', 'offcuts'].includes(mode)) return;

  const root = document.documentElement;
  root.dataset.rpBg = mode;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const canvas = () => {
    const c = document.createElement('canvas');
    c.className = 'rp-bg';
    c.setAttribute('aria-hidden', 'true');
    page.append(c);
    return c;
  };

  // ---------- water and scene (WebGL) ----------
  let gl: WebGLRenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let glCanvas: HTMLCanvasElement | null = null;
  const loc: Record<string, WebGLUniformLocation | null> = {};
  if (mode === 'water' || mode === 'lagoon') {
    glCanvas = canvas();
    gl = glCanvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (gl) {
      const g = gl;
      const shader = (type: number, src: string) => {
        const s = g.createShader(type)!;
        g.shaderSource(s, src);
        g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error('[reels-bg]', g.getShaderInfoLog(s));
        return s;
      };
      program = g.createProgram()!;
      g.attachShader(program, shader(g.VERTEX_SHADER, VERT));
      g.attachShader(program, shader(g.FRAGMENT_SHADER, mode === 'water' ? WATER : LAGOON));
      g.linkProgram(program);
      g.useProgram(program);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const p = g.getAttribLocation(program, 'p');
      g.enableVertexAttribArray(p);
      g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      for (const k of ['res', 't', 'waves', 'drops', 'tint', 'horizon', 'clouds', 'night']) loc[k] = g.getUniformLocation(program, k);
    }
  }

  // ---------- lamps and petals (2D, on top of the water) ----------
  const flat = mode === 'water' ? null : canvas();
  const ctx = flat?.getContext('2d') ?? null;

  // One glowing paper lamp, drawn once and stamped
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 128;
  const s = sprite.getContext('2d')!;
  const halo = s.createRadialGradient(64, 64, 6, 64, 64, 64);
  halo.addColorStop(0, 'rgba(255, 176, 76, 0.55)');
  halo.addColorStop(1, 'rgba(255, 140, 60, 0)');
  s.fillStyle = halo;
  s.fillRect(0, 0, 128, 128);
  const paper = s.createLinearGradient(0, 48, 0, 82);
  paper.addColorStop(0, '#e0702c');
  paper.addColorStop(0.55, '#ffe09a');
  paper.addColorStop(1, '#ffa542');
  s.fillStyle = paper;
  s.beginPath();
  s.moveTo(54, 49);
  s.lineTo(74, 49);
  s.lineTo(77, 79);
  s.lineTo(51, 79);
  s.fill();
  s.fillStyle = '#4a2d1c';
  s.fillRect(46, 79, 36, 4);

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lamps = Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd(), d: rnd(), phase: rnd() * 6.3, push: 0 }));
  const petals = Array.from({ length: 160 }, () => ({ x: rnd(), y: rnd(), d: rnd(), phase: rnd() * 6.3 }));

  let w = 0, hgt = 0, scale = 1;
  const resize = () => {
    w = page.clientWidth || innerWidth;
    hgt = (flat ?? glCanvas)!.clientHeight || innerHeight;
    scale = Math.min(devicePixelRatio, 1.5);
    if (flat) {
      flat.width = w * scale;
      flat.height = hgt * scale;
    }
    if (glCanvas) {
      // Soft picture: fewer pixels keep it cheap on phones
      glCanvas.width = Math.round(w * 0.6);
      glCanvas.height = Math.round(hgt * 0.6);
    }
  };

  const mouse = { x: -999, y: -999 };
  root.addEventListener('pointerleave', () => (mouse.x = mouse.y = -999));
  const drops: { x: number; y: number; at: number }[] = [];
  addEventListener('pointermove', (e) => {
    const last = drops[drops.length - 1];
    if (e.pointerType === 'mouse') {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }
    if (e.pointerType !== 'mouse' || still.matches) return;
    if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) > 70) drops.push({ x: e.clientX, y: e.clientY, at: time });
    if (drops.length > 6) drops.shift();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    drops.push({ x: e.clientX, y: e.clientY, at: time });
    if (drops.length > 6) drops.shift();
  }, { passive: true });

  let time = 11;
  const night = () => {
    const room = root.scrollHeight - innerHeight;
    return room > 0 ? Math.min(1, scrollY / room) * cfg.night : 0;
  };

  const drawGl = () => {
    if (!gl || !program || !glCanvas) return;
    const k = glCanvas.width / w;
    const d = new Float32Array(18).fill(99);
    drops.forEach((p, i) => d.set([p.x * k, p.y * k, time - p.at], i * 3));
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.uniform2f(loc.res, glCanvas.width, glCanvas.height);
    gl.uniform1f(loc.t, time);
    gl.uniform1f(loc.waves, cfg.waves);
    gl.uniform3fv(loc.drops, d);
    const light = ['paper', 'vox'].includes(root.dataset.rpLook ?? '');
    if (light) gl.uniform3f(loc.tint, 0.03, 0.45, 0.2);
    else gl.uniform3f(loc.tint, 0.75, 1, 0.9);
    gl.uniform1f(loc.horizon, cfg.horizon);
    gl.uniform1f(loc.clouds, cfg.clouds);
    gl.uniform1f(loc.night, night());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const drawFlat = (dt: number) => {
    if (!ctx) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, hgt);
    const count = Math.round((w < 700 ? 0.5 : 1) * cfg.lamps);
    const onWater = mode === 'lagoon';
    const top = hgt * cfg.horizon;

    lamps.slice(0, count).forEach((l) => {
      let x: number, y: number, size: number;
      if (onWater) {
        // Floating: small and crowded far away, large up close, drifting sideways
        const depth = 0.04 + l.y * l.y * 0.96;
        size = 16 + depth * 86;
        l.x = (l.x + dt * (0.002 + depth * 0.006) * cfg.speed) % 1;
        x = l.x * (w + 120) - 60 + l.push;
        y = top + depth * (hgt - top) + Math.sin(time * 1.3 + l.phase) * 3 * depth;
      } else {
        // Rising into the sky
        size = 24 + l.d * l.d * 62;
        l.y = (l.y - dt * (0.012 + l.d * 0.022) * cfg.speed + 1) % 1;
        x = l.x * w + Math.sin(time * 0.5 + l.phase) * 18 + l.push;
        y = l.y * (hgt + 160) - 80;
      }
      // The cursor nudges them aside
      const dx = x - mouse.x, dy = y - mouse.y, near = Math.max(0, 1 - Math.hypot(dx, dy) / 140);
      l.push += near * Math.sign(dx || 1) * dt * 90;
      l.push *= 1 - Math.min(1, dt * 0.6);
      const flicker = 0.9 + 0.1 * Math.sin(time * 6 + l.phase * 3);
      ctx.globalAlpha = Math.min(1, (0.55 + l.d * 0.45) * cfg.glow * flicker);
      ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      if (onWater) {
        // Its broken reflection
        ctx.fillStyle = '#ffb257';
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = 0.3 - i * 0.08;
          const wob = Math.sin(time * 3 + l.phase + i * 2) * size * 0.05;
          ctx.fillRect(x - size * 0.09 + wob, y + size * (0.16 + i * 0.09), size * 0.18, Math.max(1, size * 0.028));
        }
      }
    });

    ctx.fillStyle = '#ff8fab';
    petals.slice(0, Math.round((w < 700 ? 0.5 : 1) * cfg.petals)).forEach((p) => {
      p.y = (p.y + dt * (0.018 + p.d * 0.03) * cfg.speed) % 1;
      p.x = (p.x + dt * 0.012 * cfg.speed) % 1;
      const x = p.x * w + Math.sin(time + p.phase) * 24, y = p.y * (hgt + 40) - 20, size = 2 + p.d * 4;
      ctx.globalAlpha = 0.35 + p.d * 0.45;
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * 0.55, time * (0.5 + p.d) + p.phase, 0, 7);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  };

  // ---------- the cutting mat: its own printed marks, and offcuts left on it ----------
  let drag: { x: number; y: number } | null = null;
  let drawn = still.matches ? 1 : 0; // the marks draw themselves in once
  if (mode === 'measure') {
    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && !(e.target as Element).closest('a, button, .rp-card, dialog')) drag = { x: e.clientX, y: e.clientY + scrollY };
    });
    addEventListener('pointerup', () => (drag = null));
  }

  const colour = (name: string) => getComputedStyle(page).getPropertyValue(name).trim();

  const tag = (text: string, x: number, y: number) => {
    const c = ctx!;
    c.font = "700 11px 'Archivo Variable', sans-serif";
    const wide = c.measureText(text).width + 14;
    const left = Math.min(x, w - wide - 4), topY = Math.min(y, hgt - 24);
    c.globalAlpha = 1;
    c.fillStyle = '#141918';
    c.beginPath();
    c.roundRect(left, topY, wide, 20, 10);
    c.fill();
    c.fillStyle = '#2fe04c';
    c.textBaseline = 'middle';
    c.fillText(text, left + 7, topY + 10.5);
  };

  const drawMeasure = (dt: number) => {
    const c = ctx!, ink = colour('--text'), key = colour('--key');
    drawn = Math.min(1, drawn + dt / 1.4);
    const grown = 1 - (1 - drawn) ** 3;
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = 1;
    c.font = "700 10px 'Archivo Variable', sans-serif";
    c.textBaseline = 'middle';

    // Rulers on both edges; they scroll with the page, like the grid under them
    const narrow = w < 700;
    c.globalAlpha = 0.34 * cfg.marks;
    c.beginPath();
    for (let v = Math.floor(scrollY / 8) * 8; v < scrollY + hgt * grown; v += 8) {
      const y = Math.round(v - scrollY) + 0.5, len = v % 40 ? (narrow ? 4 : 6) : narrow ? 8 : 14;
      c.moveTo(0, y);
      c.lineTo(len, y);
      c.moveTo(w, y);
      c.lineTo(w - len, y);
    }
    c.stroke();
    if (!narrow) {
      for (let v = Math.ceil(scrollY / 200) * 200; v < scrollY + hgt * grown; v += 200) {
        c.textAlign = 'left';
        c.fillText(String(v / 40), 19, v - scrollY);
        c.textAlign = 'right';
        c.fillText(String(v / 40), w - 19, v - scrollY);
      }
    }
    c.textAlign = 'left';

    // Angle guides from the bottom corners, and the rotary circle top right
    c.globalAlpha = 0.17 * cfg.marks;
    const reach = Math.min(w, hgt) * 0.75 * grown;
    for (const [cx, way] of [[0, 1], [w, -1]]) {
      for (const deg of [30, 45, 60]) {
        const a = (deg * Math.PI) / 180, ex = cx + way * Math.cos(a) * reach, ey = hgt - Math.sin(a) * reach;
        c.beginPath();
        c.moveTo(cx, hgt);
        c.lineTo(ex, ey);
        c.stroke();
        if (!narrow) c.fillText(`${deg}°`, ex + way * 4 - (way < 0 ? 18 : 0), ey - 6);
      }
    }
    const ring = { x: w * 0.91, y: 180 - scrollY * 0.3, r: Math.min(130, w * 0.18) };
    for (const k of [1, 0.66, 0.33]) {
      c.beginPath();
      c.arc(ring.x, ring.y, ring.r * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * grown);
      c.stroke();
    }
    c.beginPath();
    for (let i = 0; i < 24 * grown; i++) {
      const a = (i * Math.PI) / 12;
      c.moveTo(ring.x + Math.cos(a) * ring.r, ring.y + Math.sin(a) * ring.r);
      c.lineTo(ring.x + Math.cos(a) * (ring.r + (i % 3 ? 6 : 12)), ring.y + Math.sin(a) * (ring.r + (i % 3 ? 6 : 12)));
    }
    c.stroke();

    if (mouse.x < 0) return;
    // The cursor measures: guides out to the rulers, in mat squares
    c.strokeStyle = key;
    c.globalAlpha = 0.7;
    c.setLineDash([5, 5]);
    c.beginPath();
    c.moveTo(0, mouse.y + 0.5);
    c.lineTo(w, mouse.y + 0.5);
    c.moveTo(mouse.x + 0.5, 0);
    c.lineTo(mouse.x + 0.5, hgt);
    c.stroke();
    c.setLineDash([]);
    const sq = (v: number) => (v / 40).toFixed(1);
    if (drag) {
      // Press and drag on empty mat: a selection with its size
      const y0 = drag.y - scrollY;
      c.fillStyle = key;
      c.globalAlpha = 0.12;
      c.fillRect(drag.x, y0, mouse.x - drag.x, mouse.y - y0);
      c.globalAlpha = 1;
      c.lineWidth = 2;
      c.strokeRect(drag.x, y0, mouse.x - drag.x, mouse.y - y0);
      tag(`${sq(Math.abs(mouse.x - drag.x))} × ${sq(Math.abs(mouse.y - y0))}`, mouse.x + 12, mouse.y + 12);
    } else tag(`${sq(mouse.x)}, ${sq(mouse.y + scrollY)}`, mouse.x + 14, mouse.y + 14);
  };

  // Torn paper left over from the reels: cream, mat green, key green and black
  const scraps = Array.from({ length: 60 }, (_, i) => {
    const long = rnd() > 0.5;
    const points = Array.from({ length: 12 }, (_, k) => {
      const a = (k / 12) * Math.PI * 2, r = 0.8 + rnd() * 0.35;
      return [Math.cos(a) * r, Math.sin(a) * r * (long ? 0.34 : 0.72)];
    });
    // Kept mostly to the margins, where the cards don't hide them
    const side = i % 2 ? 0.01 + rnd() * 0.17 : 0.82 + rnd() * 0.17;
    return { x: i % 5 ? side : rnd(), y: rnd(), d: rnd(), a: rnd() * 6.3, points, push: 0, tint: ['#f4f1e6', '#f4f1e6', '#e1e8e8', '#2fe04c', '#141918'][i % 5] };
  });
  const cut: { x: number; y: number; at: number }[] = [];

  const drawOffcuts = (dt: number) => {
    const c = ctx!;
    scraps.slice(0, Math.round((w < 700 ? 0.5 : 1) * cfg.scraps)).forEach((p) => {
      const size = 9 + p.d * p.d * 34, room = hgt + 200;
      // Nearer scraps move more with the scroll
      const y = ((((p.y * room - scrollY * (0.15 + p.d * 0.45)) % room) + room) % room) - 100 + Math.sin(time * 0.4 + p.a) * 7;
      const x = p.x * w + Math.sin(time * 0.25 + p.a * 2) * 10 + p.push;
      const dx = x - mouse.x, dy = y - mouse.y, near = Math.max(0, 1 - Math.hypot(dx, dy) / 130);
      p.push += near * Math.sign(dx || 1) * dt * 160;
      p.push *= 1 - Math.min(1, dt * 0.8);
      c.save();
      c.translate(x, y);
      c.rotate(p.a + Math.sin(time * 0.3 + p.a) * 0.25 + p.push * 0.02);
      c.beginPath();
      p.points.forEach(([px, py], k) => (k ? c.lineTo(px * size, py * size) : c.moveTo(px * size, py * size)));
      c.closePath();
      c.shadowColor = 'rgba(0, 0, 0, 0.35)';
      c.shadowBlur = 4 + p.d * 8;
      c.shadowOffsetY = 2 + p.d * 6;
      c.globalAlpha = 0.55 + p.d * 0.45;
      c.fillStyle = p.tint;
      c.fill();
      c.restore();
    });

    // The cursor is the blade: it leaves a cut that closes up again
    const last = cut[cut.length - 1];
    if (mouse.x >= 0 && !still.matches && (!last || Math.hypot(mouse.x - last.x, mouse.y + scrollY - last.y) > 5)) cut.push({ x: mouse.x, y: mouse.y + scrollY, at: time });
    while (cut.length && time - cut[0].at > cfg.cut) cut.shift();
    c.lineCap = 'round';
    for (let i = 1; i < cut.length; i++) {
      const a = cut[i - 1], b = cut[i], left = Math.max(0, 1 - (time - b.at) / (cfg.cut || 1));
      if (Math.hypot(b.x - a.x, b.y - a.y) > 160) continue; // the cursor jumped: no cut across the mat
      for (const [tint, wide, off] of [['#0c1a15', 4, 1.5], ['#f4f1e6', 2, 0]] as const) {
        c.globalAlpha = left;
        c.strokeStyle = tint;
        c.lineWidth = wide * left;
        c.beginPath();
        c.moveTo(a.x, a.y - scrollY + off);
        c.lineTo(b.x, b.y - scrollY + off);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  };

  const drawTop = (dt: number) => {
    if (mode !== 'measure' && mode !== 'offcuts') return drawFlat(dt);
    ctx!.setTransform(scale, 0, 0, scale, 0, 0);
    ctx!.clearRect(0, 0, w, hgt);
    if (mode === 'measure') drawMeasure(dt);
    else drawOffcuts(dt);
  };

  const redraw = () => {
    drawGl();
    drawTop(0);
  };

  resize();
  redraw();
  addEventListener('resize', () => { resize(); redraw(); });
  // Reduced motion: one still picture, redrawn only when the page or the look changes
  addEventListener('scroll', () => { if (still.matches) redraw(); }, { passive: true });
  new MutationObserver(() => { if (still.matches) redraw(); }).observe(root, { attributeFilter: ['data-rp-look'] });

  let last = 0;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    if (now - last < 30) return; // about 30 a second is enough for slow water
    const dt = last ? Math.min(0.1, Math.max(0, (now - last) / 1000)) : 0;
    last = now;
    // Nothing to draw behind an open game room or dialog
    if (still.matches || document.querySelector('dialog[open]')) return;
    time += dt * cfg.speed;
    drawGl();
    drawTop(dt);
  };
  requestAnimationFrame(frame);
}

function pane(cfg: Cfg, mode: Mode | null, onChange: () => void) {
  import('./config-pane').then(({ mountConfigPane }) =>
    mountConfigPane({
      title: 'Background', settings: cfg, saved: { ...saved }, saveUrl: null, onChange, side: 'left',
      switches: [{ param: 'bg', label: 'option', value: mode ?? 'none', options: { 'None (live now)': 'none', 'A · Sky lamps': 'lamps', 'B · Water': 'water', 'C · Lagoon': 'lagoon', 'D · Measure': 'measure', 'E · Offcuts': 'offcuts' } }],
      build: (p) => {
        if (mode === 'measure') p.addBinding(cfg, 'marks', { min: 0, max: 2.5, step: 0.05 });
        if (mode === 'offcuts') {
          p.addBinding(cfg, 'scraps', { min: 0, max: 60, step: 1 });
          p.addBinding(cfg, 'cut', { min: 0, max: 4, step: 0.1, label: 'cut seconds' });
        }
        p.addBinding(cfg, 'speed', { min: 0, max: 3, step: 0.1 });
        if (mode === 'lamps' || mode === 'lagoon') {
          p.addBinding(cfg, 'lamps', { min: 0, max: 90, step: 1 });
          p.addBinding(cfg, 'petals', { min: 0, max: 160, step: 1 });
          p.addBinding(cfg, 'glow', { min: 0, max: 1.5, step: 0.05 });
        }
        if (mode === 'water' || mode === 'lagoon') p.addBinding(cfg, 'waves', { min: 0, max: 3, step: 0.05 });
        if (mode === 'lagoon') {
          p.addBinding(cfg, 'horizon', { min: 0.35, max: 0.85, step: 0.01 });
          p.addBinding(cfg, 'clouds', { min: 0, max: 1, step: 0.05 });
          p.addBinding(cfg, 'night', { min: 0, max: 1, step: 0.05, label: 'night on scroll' });
        }
      },
    }),
  );
}
