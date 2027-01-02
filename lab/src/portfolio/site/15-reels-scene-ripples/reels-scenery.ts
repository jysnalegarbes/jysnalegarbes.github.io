/*
  Sceneries for /from-the-reels/ (on trial: ?scene=<id>, e.g. ?scene=lagoon).
  Runs the shaders of reels-scenes.ts on one full-screen WebGL canvas, no
  library and no images: 30 fps at reduced size, resting while a dialog (the
  game room) covers the page, a still picture with reduced motion. A picker in
  the corner switches between them for review. Values: config/reels-bg.json
  (?tweak). Styles: ReelsShell.
*/
import { head, scenes, tail, type Scene } from './reels-scenes';

export interface SceneryValues { sceneGlow: number; sceneAmount: number; sceneHorizon: number; sceneSharp: number }

const vert = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
const NAMES = ['uRes', 'uM', 'uTime', 'uHz', 'uGlow', 'uAmount', 'uScroll', 'uScrim', 'uShade', 'uTitle', 'uR', 'uL', 'uF'];
const PALETTE = ['--bg', '--text', '--soft', '--key', '--edge', '--halo', '--accent', '--on', '--chip', '--glow'];

export function mountScenery(page: HTMLElement, cfg: SceneryValues, first: string) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'rp-scene';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return () => {}; // the flat colour under it stays
  page.append(canvas);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // The words themselves, not the heading's full-width box
  const heading = page.querySelector('h1');
  const title = heading && document.createRange();
  title?.selectNodeContents(heading!);

  // Each scenery's shader is built the first time it is shown
  type Built = { program: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };
  const built = new Map<string, Built | null>();
  const build = (scene: Scene): Built | null => {
    const program = gl.createProgram()!;
    const vignette = scene.light ? '0.08' : '0.3';
    for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, `#define VIGNETTE ${vignette}\n${head}${scene.body}${tail}`]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(scene.name, gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    return { program, at: Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(program, name)])) };
  };

  let id = scenes[first] ? first : 'lagoon';
  const rings = new Float32Array(20);
  let taps: { x: number; y: number; t: number; power: number }[] = [];
  const mouse = { x: 9, y: 9 };
  let w = 1, h = 1, waked = 0;

  const draw = () => {
    if (root.dataset.rpLook !== 'scene') return;
    const scene = scenes[id];
    if (!built.has(id)) built.set(id, build(scene));
    const b = built.get(id);
    if (!b) return;
    const res = Math.min(devicePixelRatio, 1.5) * cfg.sceneSharp;
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    if (canvas.width !== Math.round(w * res) || canvas.height !== Math.round(h * res)) {
      canvas.width = Math.round(w * res);
      canvas.height = Math.round(h * res);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    const now = performance.now();
    const t = (still.matches ? 12 : now / 1000) % 600;
    const scroll = Math.min(scrollY / h, 1);
    // Scrolling down lifts the horizon a little, showing more of the ground
    const hz = scene.hz + cfg.sceneHorizon + scroll * 0.1;
    taps = taps.filter((p) => now - p.t < 2600);
    rings.fill(0);
    taps.slice(-5).forEach((p, i) => {
      const age = (now - p.t) / 1000;
      rings.set([p.x, p.y, age, p.power * (1 - age / 2.6)], i * 4);
    });

    gl.useProgram(b.program);
    gl.uniform2f(b.at.uRes, canvas.width, canvas.height);
    gl.uniform2f(b.at.uM, mouse.x, mouse.y);
    gl.uniform1f(b.at.uTime, t);
    gl.uniform1f(b.at.uHz, hz);
    gl.uniform1f(b.at.uGlow, cfg.sceneGlow);
    gl.uniform1f(b.at.uAmount, cfg.sceneAmount);
    gl.uniform1f(b.at.uScroll, scroll);
    gl.uniform4fv(b.at.uR, rings);
    const box = title?.getBoundingClientRect();
    if (box) gl.uniform4f(b.at.uTitle, (box.left + box.width / 2 - w / 2) / h, 1 - (box.top + box.height / 2) / h, (box.width / 2 / h) * 1.2, (box.height / h) * 1.1);
    const [red, green, blue] = scene.halo.split(',').map((v) => Number(v) / 255);
    gl.uniform3f(b.at.uShade, red, green, blue);
    gl.uniform1f(b.at.uScrim, box ? (scene.scrim ?? 0.3) : 0);
    for (const [name, value] of Object.entries(scene.data?.(t, w / h, hz, cfg.sceneAmount) ?? {})) gl.uniform4fv(b.at[name], value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // The page takes the scenery's colours; another background gives them back
  const colour = () => {
    if (root.dataset.rpLook !== 'scene') return PALETTE.forEach((name) => page.style.removeProperty(name));
    const s = scenes[id];
    const values = [s.base, s.text, s.soft, s.light ? s.accent : '#6dff8f', s.edge, s.halo, s.accent, s.on, s.chip, `${s.edge}${s.light ? '40' : '66'}`];
    PALETTE.forEach((name, i) => page.style.setProperty(name, values[i]));
  };

  // 30 fps, resting while a dialog covers the page
  let running = false, shown = 0;
  const alive = () => root.dataset.rpLook === 'scene' && !still.matches;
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
    colour();
    draw();
    if (running || !alive()) return;
    running = true;
    requestAnimationFrame(tick);
  };

  // The review picker
  const ids = Object.keys(scenes);
  const picker = document.createElement('div');
  picker.className = 'rp-pick';
  picker.innerHTML = `<button type="button" aria-label="Previous scenery">‹</button><select aria-label="Scenery">${
    ids.map((key, i) => `<option value="${key}">${i + 1}/${ids.length} · ${scenes[key].name}</option>`).join('')
  }</select><button type="button" aria-label="Next scenery">›</button>`;
  const select = picker.querySelector('select')!;
  const show = (next: string) => {
    id = next;
    select.value = next;
    taps = [];
    const url = new URL(location.href);
    url.searchParams.set('scene', next);
    history.replaceState(history.state, '', url);
    if (root.dataset.rpLook === 'scene') wake();
    else root.dataset.rpLook = 'scene'; // the observer wakes it
  };
  select.addEventListener('change', () => show(select.value));
  picker.querySelectorAll('button').forEach((button, i) =>
    button.addEventListener('click', () => show(ids[(ids.indexOf(id) + (i ? 1 : -1) + ids.length) % ids.length])));
  page.append(picker);
  select.value = id;

  const place = (e: PointerEvent) => ({ x: (e.clientX - w / 2) / h, y: 1 - e.clientY / h });
  const splash = (e: PointerEvent, power: number) => {
    if (alive() && !(e.target as Element).closest('.rp-pick')) taps.push({ ...place(e), t: performance.now(), power });
  };
  addEventListener('pointerdown', (e) => splash(e, 1));
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    Object.assign(mouse, place(e));
    if (performance.now() - waked < 260) return;
    waked = performance.now();
    splash(e, 0.08);
  }, { passive: true });
  addEventListener('resize', draw);
  addEventListener('scroll', () => still.matches && draw(), { passive: true });
  new MutationObserver(wake).observe(root, { attributeFilter: ['data-rp-look'] });
  wake();
  return draw;
}
