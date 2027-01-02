// Block World: roam a floating island, pick up the pieces, climb to the flag.
// The level and movement are in world-map.ts; this draws it (plain WebGL) and reads the controls.
import { GREEN, INK, PAPER, SANS, box, clamp, floats, type Env, type Game } from './kit';
import { clock } from './event';
import { HALF, STEP, body, build, floor, grain, recorder, step, type Event, type Solid } from './world-map';

const VERT = `
attribute vec3 p, n; attribute vec2 t;
uniform mat4 view; uniform vec3 at, size; uniform float yaw;
varying vec3 vn, vw; varying vec2 vt;
void main() {
  float c = cos(yaw), s = sin(yaw);
  mat3 r = mat3(c, 0., -s, 0., 1., 0., s, 0., c);
  vw = r * (p * size) + at;
  vn = r * n; vt = t;
  gl_Position = view * vec4(vw, 1.);
}`;
const FRAG = `
precision mediump float;
varying vec3 vn, vw; varying vec2 vt;
uniform vec3 color, eye; uniform float grid, glow, photo, alpha; uniform sampler2D map;
void main() {
  vec3 base = color;
  vec2 g = abs(fract(vw.xz / 2.) - .5);
  float line = step(.475, max(g.x, g.y)) * step(.5, vn.y) * grid;
  base = mix(base, vec3(.55, .8, .66), line * .45);
  float face = step(.5, photo) * step(.5, dot(vn, normalize(vec3(-vw.x, 0., -vw.z))));
  vec3 pic = texture2D(map, vt).rgb;
  float light = .62 + .3 * max(dot(vn, normalize(vec3(.45, .9, .35))), 0.) + .08 * vn.y;
  vec3 col = mix(base * mix(light, 1., glow), pic, face);
  float fog = smoothstep(34., 85., distance(vw, eye));
  gl_FragColor = vec4(mix(col, vec3(.063, .082, .078), fog) * alpha, alpha);
}`;

/** One context for the whole visit: browsers only allow a handful */
let kept: ReturnType<typeof renderer> | null = null;
function renderer() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true })!;
  if (!gl) throw new Error('No WebGL');
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
  gl.useProgram(program);

  // One cube, used for everything
  const data: number[] = [];
  for (const axis of [0, 1, 2]) for (const sign of [-1, 1]) {
    const u = axis === 0 ? 2 : 0, v = axis === 1 ? 2 : 1;
    const corner = (a: number, b: number) => {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[axis] = sign * 0.5;
      p[u] = a - 0.5;
      p[v] = b - 0.5;
      n[axis] = sign;
      // So a picture reads the right way round from outside
      const flip = (axis === 2 && sign < 0) || (axis === 0 && sign > 0);
      data.push(...p, ...n, flip ? 1 - a : a, 1 - b);
    };
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) corner(a, b);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  [['p', 3, 0], ['n', 3, 12], ['t', 2, 24]].forEach(([name, n, offset]) => {
    const at = gl.getAttribLocation(program, name as string);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n as number, gl.FLOAT, false, 32, offset as number);
  });
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = Object.fromEntries(['view', 'at', 'size', 'yaw', 'color', 'eye', 'grid', 'glow', 'photo', 'alpha'].map((n) => [n, gl.getUniformLocation(program, n)]));
  const textures = new Map<HTMLImageElement, WebGLTexture>();
  const texture = (img: HTMLImageElement) => {
    let t = textures.get(img);
    if (!t && img.complete && img.naturalWidth) {
      t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      textures.set(img, t);
    }
    return t;
  };
  return { canvas, gl, u, texture };
}

const rgb = new Map<string, [number, number, number]>();
const colour = (hex: string) => {
  let c = rgb.get(hex);
  if (!c) rgb.set(hex, (c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]));
  return c;
};

export default function world(env: Env): Game {
  const { ctx: c, cfg } = env;
  const { canvas, gl, u, texture } = (kept ??= renderer());
  const w = build(), me = body(w.spawn), pop = floats(), race = env.race, moves = recorder();
  // Where to draw the body: between the last two steps, so it glides on any screen
  const at = { x: me.x, y: me.y, z: me.z };
  if (race) w.items = []; // only the clock counts
  const keys = new Set<string>();
  let yaw = 0, pitch = 0.42, face = Math.PI, stride = 0, time = 0, score = 0, got = 0;
  let kx = me.x, ky = me.y, kz = me.z;
  let jump = false, held = false, over = 0, looked = 0, spare = 0, raced = 0;
  const eye = [0, 0, 0], aim = [me.x, me.y + 1.2, me.z];
  // Fingers: the stick (left side), the camera (anywhere else), the jump button
  let stick: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  let look: { id: number; x: number; y: number } | null = null;
  let thumb: number | null = null;
  const button = () => ({ x: env.W - 68, y: env.H - 96, r: 44 });
  env.say(race ? 'The clock is running. Go!' : env.touch ? 'Left thumb moves, the button jumps. Drag to look around' : 'WASD or arrows move, Space jumps, drag to look around');
  env.score(0);

  // Posted videos, standing round the island
  const boards = env.covers.slice(0, 8).map((v, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    return { img: v.img, x: Math.sin(a) * 22.5, z: Math.cos(a) * 22.5, yaw: a + Math.PI };
  });

  const press = (k: string, down: boolean) => {
    const key = k.toLowerCase();
    if (key === ' ') {
      if (down && !held) jump = true;
      held = down;
    } else if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      if (down) keys.add(key);
      else keys.delete(key);
    } else return false;
    return true;
  };
  const drop = () => { keys.clear(); held = false; stick = look = null; thumb = null; };
  addEventListener('blur', drop);

  const draw = (x: number, y: number, z: number, sx: number, sy: number, sz: number, hex: string, turn = 0, glow = 0) => {
    gl.uniform3f(u.at, x, y, z);
    gl.uniform3f(u.size, sx, sy, sz);
    gl.uniform3fv(u.color, colour(hex));
    gl.uniform1f(u.yaw, turn);
    gl.uniform1f(u.glow, glow);
    gl.drawArrays(gl.TRIANGLES, 0, 36);
  };
  const solid = (s: Solid) => {
    // A step about to drop shivers first
    const shake = s.fade && s.fade.t > 0 && !env.still ? Math.sin(w.clock * 60) * 0.07 : 0;
    gl.uniform1f(u.grid, s.grid ? 1 : 0);
    draw(s.x + shake, s.y, s.z, s.w, s.h, s.d, s.color);
    gl.uniform1f(u.grid, 0);
    if (s === w.pad) draw(s.x, s.y + 0.12, s.z, 1.4, 0.04, 1.4, me.check >= 0 ? GREEN : '#4d6b58', 0, 1);
  };

  /** Jayson's mascot in blocks: backwards cream cap, black glasses and tee, cargo joggers, sneakers */
  const mascot = () => {
    const walking = me.ground && Math.hypot(me.vx, me.vz) > 0.6;
    const swing = walking && !env.still ? Math.sin(stride) : 0, up = me.ground ? 0 : 1;
    const s = Math.sin(face), co = Math.cos(face);
    const part = (x: number, y: number, z: number, sx: number, sy: number, sz: number, hex: string) =>
      draw(at.x + x * co + z * s, at.y + y, at.z - x * s + z * co, sx, sy, sz, hex, face);
    for (const side of [-1, 1]) {
      const k = swing * side * 0.26, lift = up * (side < 0 ? 0.18 : 0.06);
      part(side * 0.15, 0.1 + lift + Math.max(0, k) * 0.3, k + 0.04, 0.24, 0.2, 0.36, '#d9dcd8'); // sneaker
      part(side * 0.15, 0.4 + lift, k * 0.55, 0.24, 0.42, 0.26, '#55584a'); // joggers
      part(side * 0.39, 0.88 + up * 0.22, -k * 0.7, 0.16, 0.44, 0.2, INK); // sleeve
      part(side * 0.39, 0.6 + up * 0.22, -k * 0.9, 0.15, 0.14, 0.18, '#c68e62'); // hand
    }
    part(0, 0.86, 0, 0.6, 0.54, 0.34, '#1c2221'); // tee
    part(0, 1.4, 0, 0.6, 0.54, 0.54, '#d9a074'); // head
    part(0, 1.45, -0.19, 0.64, 0.5, 0.2, '#2a1d16'); // hair at the back
    part(0, 1.72, -0.01, 0.66, 0.2, 0.6, '#efe6cd'); // cap
    part(0, 1.66, -0.42, 0.4, 0.07, 0.26, '#efe6cd'); // brim, behind
    for (const side of [-1, 1]) {
      part(side * 0.15, 1.44, 0.285, 0.21, 0.15, 0.03, INK);
      part(side * 0.15, 1.44, 0.302, 0.13, 0.08, 0.02, '#cfe6ff');
    }
    part(0, 1.46, 0.29, 0.1, 0.03, 0.02, INK);
    part(0, 1.24, 0.28, 0.2, 0.04, 0.02, '#8a4b38');
  };

  const events = (list: Event[]) => {
    for (const e of list) {
      if (e === 'jump') env.sound('throw', 1.3);
      if (e === 'crumble') env.sound('click', 0.6);
      if (e === 'hit') { env.sound('hit'); env.shake(8); }
      if (e === 'fall') { env.sound('hit'); env.say('Splash, into the dark. Back to the start'); }
      if (e === 'item') {
        got++;
        score += 10;
        env.score(score);
        env.sound('pop', 1 + got * 0.06);
        pop.add('+10', env.W / 2, env.H * 0.42, GREEN);
      }
      if (e === 'check') { env.sound('win'); env.say('Checkpoint. If you fall, the green pad on the island brings you back here'); }
      if (e === 'back') env.sound('pop', 1.6);
      if (e === 'flag' && !over) {
        over = 0.001;
        if (race) {
          raced = performance.now() - race.began;
          race.flag(moves.end());
        } else {
          score += 100 + Math.max(0, 300 - Math.floor(time));
          env.score(score);
        }
        env.sound('win');
        env.shake(6);
        pop.add('You made it!', env.W / 2, env.H * 0.34, GREEN);
      }
    }
  };

  const update = (dt: number) => {
    if (over && over < 9 && (over += dt) > 1.2) {
      over = 9;
      env.end(score);
    }
    const down = (...k: string[]) => (k.some((n) => keys.has(n)) ? 1 : 0);
    let right = down('d', 'arrowright') - down('a', 'arrowleft'), ahead = down('w', 'arrowup') - down('s', 'arrowdown');
    if (stick) {
      right += stick.dx;
      ahead -= stick.dy;
    }
    const turning = down('e') - down('q');
    if (turning) {
      yaw -= turning * dt * 2.2;
      looked = 1.5;
    }
    const length = Math.hypot(right, ahead), k = over ? 0 : length > 1 ? 1 / length : 1;
    const s = Math.sin(yaw), co = Math.cos(yaw);
    const mx = grain((right * co - ahead * s) * k), mz = grain((-right * s - ahead * co) * k);
    for (spare += dt; spare >= STEP; spare -= STEP) {
      [kx, ky, kz] = [me.x, me.y, me.z];
      const hop = jump && !over;
      jump = false;
      if (!over) {
        time += STEP;
        moves.add(mx, mz, hop);
      }
      events(step(w, me, over ? 0 : mx, over ? 0 : mz, hop, STEP, cfg.world));
    }
    // Moved by a pad or a fall: no gliding across the island
    const f = Math.hypot(me.x - kx, me.y - ky, me.z - kz) > 1 ? 1 : spare / STEP;
    at.x = kx + (me.x - kx) * f;
    at.y = ky + (me.y - ky) * f;
    at.z = kz + (me.z - kz) * f;

    looked = Math.max(0, looked - dt);
    if (Math.hypot(mx, mz) > 0.15) {
      const to = Math.atan2(mx, mz);
      face += Math.atan2(Math.sin(to - face), Math.cos(to - face)) * Math.min(1, dt * 14);
      stride += dt * 12;
      // The camera swings in behind, unless it was just moved by hand or you walk back at it
      const behind = Math.atan2(-mx, -mz), off = Math.atan2(Math.sin(behind - yaw), Math.cos(behind - yaw));
      if (!looked && !look && Math.abs(off) < 2.2) yaw += off * Math.min(1, dt * 1.3);
    }
  };

  const render = (dt: number) => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const cw = Math.round(env.W * dpr), ch = Math.round(env.H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
    }
    const narrow = env.W < env.H, far = narrow ? 9.5 : 8;
    const ease = 1 - Math.exp(-dt * 10);
    aim[0] += (at.x - aim[0]) * ease;
    aim[1] += (Math.max(at.y, -3) + 1.2 - aim[1]) * ease;
    aim[2] += (at.z - aim[2]) * ease;
    eye[0] = aim[0] + Math.sin(yaw) * Math.cos(pitch) * far;
    eye[1] = aim[1] + Math.sin(pitch) * far;
    eye[2] = aim[2] + Math.cos(yaw) * Math.cos(pitch) * far;

    // Perspective times look-at, column major
    const f = 1 / Math.tan((narrow ? 68 : 55) * Math.PI / 360), n = 0.1, z = 200;
    const zx = Math.sin(yaw) * Math.cos(pitch), zy = Math.sin(pitch), zz = Math.cos(yaw) * Math.cos(pitch);
    const X = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const Y = [zy * X[2] - zz * X[1], zz * X[0] - zx * X[2], zx * X[1] - zy * X[0]];
    const Z = [zx, zy, zz];
    const dot = (a: number[]) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
    const fx = (f * env.H) / env.W, a = (z + n) / (n - z), b = (2 * z * n) / (n - z);
    const view = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      const col = i < 3 ? [X[i], Y[i], Z[i]] : [dot(X), dot(Y), dot(Z)];
      view.set([col[0] * fx, col[1] * f, col[2] * a + (i === 3 ? b : 0), -col[2]], i * 4);
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.view, false, view);
    gl.uniform3f(u.eye, eye[0], eye[1], eye[2]);
    gl.uniform1f(u.alpha, 1);
    gl.uniform1f(u.photo, 0);
    gl.uniform1f(u.grid, 0);

    for (const s of w.solids) if (!s.off) solid(s);
    for (const s of w.spinners) {
      draw(s.x, s.y - 0.1, s.z, 0.6, 0.5, 0.6, INK);
      draw(s.x, s.y, s.z, s.r * 2, 0.34, 0.4, '#f2543d', s.a);
    }
    for (const i of w.items) {
      if (i.got) continue;
      const bob = env.still ? 0 : Math.sin(w.clock * 3 + i.x) * 0.15;
      draw(i.x, i.y + bob, i.z, 0.55, 0.55, 0.55, i.color, env.still ? 0.6 : w.clock * 2, 0.55);
    }
    // The flag
    draw(w.flag.x, w.flag.y + 1.6, w.flag.z, 0.14, 3.2, 0.14, PAPER);
    for (let i = 0; i < 4; i++) {
      const wave = env.still ? 0 : Math.sin(w.clock * 4 - i) * 0.08 * i;
      draw(w.flag.x + 0.28 + i * 0.36, w.flag.y + 2.75, w.flag.z + wave, 0.36, 0.8, 0.08, GREEN, 0, 0.6);
    }
    for (const bd of boards) {
      const t = texture(bd.img);
      draw(bd.x, 0.2, bd.z, 0.3, 3, 0.3, '#9aa5a1');
      if (t) gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1f(u.photo, t ? 1 : 0);
      draw(bd.x, 3.6, bd.z, 3.4, 4.8, 0.2, PAPER, bd.yaw, 1);
      gl.uniform1f(u.photo, 0);
    }
    mascot();

    // Where you would land: the one thing that makes jumping readable
    const ground = floor(w, at.x, at.y + 0.05, at.z);
    if (ground > -Infinity) {
      gl.enable(gl.BLEND);
      gl.uniform1f(u.alpha, clamp(0.45 - (at.y - ground) * 0.04, 0.15, 0.45));
      draw(at.x, ground + 0.02, at.z, HALF * 2.1, 0.01, HALF * 2.1, '#000000');
      gl.uniform1f(u.alpha, 1);
      gl.disable(gl.BLEND);
    }
    c.drawImage(canvas, 0, 0, env.W, env.H);
  };

  const controls = () => {
    if (!env.touch) return;
    const b = button();
    c.globalAlpha = thumb === null ? 0.75 : 1;
    c.beginPath();
    c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    c.fillStyle = thumb === null ? PAPER : GREEN;
    c.fill();
    c.fillStyle = INK;
    c.font = `800 15px ${SANS}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('JUMP', b.x, b.y + 1);
    c.textBaseline = 'alphabetic';
    const ring = stick ?? { x: 84, y: env.H - 116, dx: 0, dy: 0 };
    c.globalAlpha = stick ? 0.9 : 0.5;
    c.lineWidth = 3;
    c.strokeStyle = PAPER;
    c.beginPath();
    c.arc(ring.x, ring.y, 52, 0, Math.PI * 2);
    c.stroke();
    box(c, ring.x + ring.dx * 40 - 22, ring.y + ring.dy * 40 - 22, 44, 44, 22, PAPER);
    c.globalAlpha = 1;
  };

  return {
    multi: true,
    fluid: true,
    down(x, y, id = 0) {
      const b = button();
      if (env.touch && Math.hypot(x - b.x, y - b.y) < b.r + 18) {
        thumb = id;
        jump = true;
      } else if (env.touch && x < env.W * 0.45 && !stick) stick = { id, x, y, dx: 0, dy: 0 };
      else look = { id, x, y };
    },
    move(x, y, _held, id = 0) {
      if (stick?.id === id) {
        const dx = (x - stick.x) / 46, dy = (y - stick.y) / 46, l = Math.max(1, Math.hypot(dx, dy));
        stick.dx = dx / l;
        stick.dy = dy / l;
      } else if (look?.id === id) {
        yaw -= (x - look.x) * 0.007;
        pitch = clamp(pitch + (y - look.y) * 0.005, 0.08, 1.15);
        look.x = x;
        look.y = y;
        looked = 1.5;
      }
    },
    up(_x, _y, id = 0) {
      if (stick?.id === id) stick = null;
      if (look?.id === id) look = null;
      if (thumb === id) thumb = null;
    },
    key: (k) => press(k, true),
    keyUp: (k) => void press(k, false),
    stop: () => removeEventListener('blur', drop),
    frame(dt) {
      update(dt);
      if (race) env.score(clock(raced || performance.now() - race.began));
      env.status(race ? 'Timed run' : `${got}/${w.items.length} pieces · ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`);
      render(dt);
      controls();
      pop.draw(c, dt, env.W);
    },
  };
}
