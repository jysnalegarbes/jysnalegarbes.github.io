/*
  Layout option: Swarm → ring  (/in-progress/?layout=ring)
  -------------------------------------------------------
  Technique study after a card swarm spotted on premotio.com (no code or
  assets from it). The entries hang all over the hero as paper cards,
  drifting down slowly and spinning fast on their own tilted axes, smeared
  like a long exposure (copies at their last angles); scroll, drag or the
  arrow keys gather them, one after another, into a ring of fanned cards
  seen from a little above, then keep spinning it; scroll on and the ring
  bends into a rolling wave (wobble). Scroll back and they
  scatter again. In the ring, the smear follows travel instead. Hover: clip,
  click: focus view (common.ts).
  The hovered card also bends like paper under a thumb (an SVG displacement
  filter eased in and out; `curl` px at most, `curlSize` scales the folds).
  CSS 3D only. Reduced motion: no float,
  no fringe, no easing.
*/
import {
  bindInput,
  clamp,
  ease,
  loop,
  mod,
  openFocus,
  playClip,
  reduced,
  repeat,
  tile,
  type IpItem,
  type LayoutSettings,
} from './common';

/** Deterministic 0–1 noise per index, so the swarm is the same every visit */
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
/** A tilted spin axis per card (never flat in the screen plane: those flip) */
const tumbleAxis = (i: number): [number, number, number] => {
  const ax = rand(i, 13) - 0.5;
  const ay = rand(i, 14) - 0.5;
  const az = (rand(i, 15) - 0.5) * 0.6;
  const l = Math.hypot(ax, ay, az) || 1;
  return [ax / l, ay / l, az / l];
};
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function mountRing(stage: HTMLElement, items: IpItem[], all: LayoutSettings) {
  const s = all.ring;
  stage.classList.add('ipx-ring');
  const view = document.createElement('div');
  view.className = 'ipx-ring__view';
  const world = document.createElement('div');
  world.className = 'ipx-ring__world';
  view.append(world);
  stage.append(view);

  type Card = {
    wrap: HTMLElement;
    tile: HTMLElement;
    item: IpItem;
    seed: number[];
    lag: number;
    prev: [number, number, number] | null;
    v: number;
    /** smoothed screen velocity, px/s */
    vx: number;
    vy: number;
    /** last screen position */
    sp: [number, number] | null;
    /** tinted copies trailing behind: the motion smear */
    ghosts: HTMLElement[];
    smear?: boolean;
    /** own tumble: axis, integrated angle, and the whole turn it settles to in the ring */
    axis: [number, number, number];
    ang: number;
    snap: number;
    /** 0–1 paper bend, eased toward 1 while hovered */
    curl: number;
    /** the card's own displacement filter */
    turb?: SVGElement;
    disp?: SVGElement;
  };
  let cards: Card[] = [];

  // One tiny displacement filter per card: fractal noise bends the picture
  // and its outline like a sheet of paper (only while the card is touched)
  const NS = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', '0');
  defs.setAttribute('height', '0');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;pointer-events:none';
  stage.append(defs);

  function build() {
    world.replaceChildren();
    defs.replaceChildren();
    cards = repeat(items, Math.round(s.count)).map((item, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'ipx-ring__card';
      const t = tile(item);
      // Smear: copies spread along the card's path, warm → cool toward the tail
      const TINTS = ['rgb(255 140 60 / 0.3)', 'rgb(255 255 255 / 0)', 'rgb(255 80 120 / 0.2)', 'rgb(60 150 255 / 0.35)'];
      const ghosts = TINTS.map((tint) => {
        const g = document.createElement('div');
        g.className = 'ipx-ring__ghost';
        g.setAttribute('aria-hidden', 'true');
        // the tint is screen-blended over the image, so dark cards streak in colour too
        g.style.backgroundImage = `linear-gradient(${tint}, ${tint})${item.src ? `, url("${item.src}")` : ''}`;
        return g;
      });
      wrap.append(...ghosts, t);
      world.append(wrap);
      const f = document.createElementNS(NS, 'filter');
      f.id = `ipx-paper-${i}`;
      f.setAttribute('x', '-20%');
      f.setAttribute('y', '-20%');
      f.setAttribute('width', '140%');
      f.setAttribute('height', '140%');
      f.setAttribute('color-interpolation-filters', 'sRGB');
      const turb = document.createElementNS(NS, 'feTurbulence');
      turb.setAttribute('type', 'fractalNoise');
      turb.setAttribute('numOctaves', '2');
      turb.setAttribute('seed', String(3 + i * 7));
      turb.setAttribute('result', 'n');
      const disp = document.createElementNS(NS, 'feDisplacementMap');
      disp.setAttribute('in', 'SourceGraphic');
      disp.setAttribute('in2', 'n');
      disp.setAttribute('scale', '0');
      disp.setAttribute('xChannelSelector', 'R');
      disp.setAttribute('yChannelSelector', 'G');
      f.append(turb, disp);
      defs.append(f);
      return {
        wrap,
        tile: t,
        item,
        seed: Array.from({ length: 9 }, (_, k) => rand(i + 1, k + 1)),
        lag: rand(i + 1, 9), // order in which cards join the ring
        prev: null,
        v: 0,
        vx: 0,
        vy: 0,
        sp: null,
        ghosts,
        axis: tumbleAxis(i + 1),
        ang: rand(i + 1, 12) * 360,
        snap: 0,
        curl: 0,
        turb,
        disp,
      };
    });
  }

  const still = reduced();
  let travel = 0;
  let target = 0;
  let idle = 0; // idle spin, degrees
  let time = 0;
  let w = 0;
  let h = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };

  function layout() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    h = Math.min(vh * s.size, vw * 0.5);
    w = h * 0.75;
    view.style.perspective = `${s.perspective}px`;
    cards.forEach((c) => {
      c.wrap.style.width = `${w}px`;
      c.wrap.style.height = `${h}px`;
      c.wrap.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
      c.prev = null;
      c.sp = null;
    });
  }

  function place(dt: number) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const R = s.radius * Math.min(vw, vh * 1.6);
    const n = cards.length;
    const g = clamp(travel / s.gather, 0, 1); // 0 = swarm, 1 = ring
    const spin = Math.max(0, travel - s.gather) * (s.spin / 100) + idle;
    const ge = inOut(g);
    // Wobble: past the ring, it bends into a wave that rolls around it
    const wb = inOut(clamp((travel - s.gather - s.wobbleAt) / s.gather, 0, 1)) * s.wobble;

    const fl = still ? 0 : 1;
    // Swarm slab: the whole screen, a shallow depth, falling slowly (wraps)
    const H = vh * 1.35 * s.scatter;

    cards.forEach((c, i) => {
      const [a, b, cz, d, e, f, ph, sp, rr] = c.seed;
      // Each card joins a little after the one before (lag spreads it)
      const q = inOut(clamp(g * 1.6 - c.lag * 0.6, 0, 1));

      // Swarm: paper cards hang all over the hero, drifting down slowly and
      // spinning fast around their own tilted axis (that spin is the show)
      const sx = (a - 0.5) * vw * 1.1 * s.scatter + Math.sin(time * (0.3 + sp * 0.3) + ph * 6.3) * 30 * fl;
      const sy = -H / 2 + mod(b * H + time * s.fall * (0.6 + sp * 0.8) * fl, H);
      const sz = lerp(-700, 260, cz);
      const srx = (d - 0.5) * 40;
      const sry = (e - 0.5) * 40;
      const srz = (f - 0.5) * 90;
      const omega = lerp(70, 260, rr) * s.tumble * (1 - q) * fl; // deg/s
      c.ang += omega * dt;
      if (q <= 0) c.snap = Math.round(c.ang / 360) * 360; // the turn it settles to
      const turn = lerp(c.ang, c.snap, q);
      const [ax, ay, az] = c.axis;

      // Ring: on a circle, each card's face along the radius (fanned pages)
      const th = (i / n) * 360 + spin;
      const rad = (th * Math.PI) / 180;
      const rx = Math.sin(rad) * R;
      const rz = Math.cos(rad) * R;
      const rry = sry + wrap180(th + 90 - sry);
      // two lifts per lap (a saddle) + one (a tilt), rolling with time
      const lift = wb ? wb * (Math.sin(rad * 2 + time * s.wobbleSpeed) * 0.7 + Math.cos(rad - time * s.wobbleSpeed * 0.5) * 0.3) : 0;
      const ry0 = -lift * R * 0.6;
      const rrx = lift * 55; // lifted cards lay back

      const x = lerp(sx, rx, q);
      const y = lerp(sy, ry0, q);
      const z = lerp(sz, rz, q);
      c.wrap.style.transform =
        `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
        `rotateY(${lerp(sry, rry, q).toFixed(2)}deg) rotateX(${lerp(srx, rrx, q).toFixed(2)}deg) rotateZ(${lerp(srz, 0, q).toFixed(2)}deg) ` +
        `rotate3d(${ax.toFixed(3)}, ${ay.toFixed(3)}, ${az.toFixed(3)}, ${turn.toFixed(2)}deg) ` +
        `scale(${lerp(s.paper, 1, q).toFixed(3)})`;

      // Motion smear, like a long exposure: copies of the card at its last
      // few angles (spin) and positions (travel), warm → cool toward the tail
      if (!still && dt > 0) {
        const P = s.perspective;
        const k = P / Math.max(P - z, 1); // perspective scale at this depth
        const px = x * k;
        const py = y * k;
        if (c.prev && Math.abs(y - c.prev[1]) > H * 0.5) c.sp = null; // wrapped
        if (c.sp) {
          const e2 = ease(0.07, dt);
          c.vx += ((px - c.sp[0]) / dt - c.vx) * e2;
          c.vy += ((py - c.sp[1]) / dt - c.vy) * e2;
        }
        c.sp = [px, py];
        c.prev = [x, y, z];
        const speed = Math.hypot(c.vx, c.vy);
        const vt = clamp(speed / 800, 0, 1);
        const vr = clamp(omega / 240, 0, 1);
        const v = Math.max(vt, vr) * s.chroma;
        if (v > 0.03) {
          // travel trail, on screen → the card's own plane (roughly: undo spin + scale)
          const L = speed > 1 ? Math.min(speed * 0.09 * s.chroma, w * 1.1) / (k * lerp(s.paper, 1, q)) : 0;
          const rzr = (-lerp(srz, 0, q) * Math.PI) / 180;
          const dx = speed > 1 ? -c.vx / speed : 0;
          const dy = speed > 1 ? -c.vy / speed : 0;
          const lx = dx * Math.cos(rzr) - dy * Math.sin(rzr);
          const ly = dx * Math.sin(rzr) + dy * Math.cos(rzr);
          const shutter = 0.3 * s.chroma; // s of spin each trail covers
          const gop = Math.min(0.14 + v * 0.22, 0.38).toFixed(2);
          const bl = (2.5 + v * 4).toFixed(1);
          c.ghosts.forEach((gh, gi) => {
            const fr = (gi + 1) / c.ghosts.length;
            gh.style.opacity = gop;
            gh.style.translate = `${(lx * L * fr).toFixed(1)}px ${(ly * L * fr).toFixed(1)}px`;
            gh.style.rotate = `${ax.toFixed(3)} ${ay.toFixed(3)} ${az.toFixed(3)} ${(-omega * shutter * fr).toFixed(2)}deg`;
            gh.style.filter = `blur(${bl}px)`;
          });
          c.tile.style.opacity = (1 - 0.2 * v).toFixed(2);
          c.smear = true;
        } else if (c.smear) {
          c.ghosts.forEach((gh) => (gh.style.opacity = '0'));
          c.tile.style.opacity = '';
          c.smear = false;
        }
      }
    });

    // The ring is seen from a little above; the cursor tilts it a touch
    world.style.transform =
      `rotateX(${(-s.tilt * ge - look.y * 4).toFixed(2)}deg) rotateY(${(look.x * 6).toFixed(2)}deg)`;
  }

  const cardAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((n) => n.classList.contains('ipx-tile'));
    const hit = cards.find((c) => c.tile === el);
    if (hit) return hit;
    // Mobile Safari hit-tests 3D-transformed cards unreliably: fall back to
    // the card whose on-screen box holds the point (nearest centre wins)
    let best: Card | null = null;
    let bestD = Infinity;
    for (const c of cards) {
      const r = c.tile.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < bestD) [best, bestD] = [c, d];
    }
    return best;
  };

  let hovered: Card | null = null;
  const setHover = (c: Card | null) => {
    if (c === hovered) return;
    if (hovered) {
      hovered.wrap.classList.remove('is-hover');
      playClip(hovered.tile, hovered.item, false);
    }
    hovered = c;
    if (c) {
      c.wrap.classList.add('is-hover');
      playClip(c.tile, c.item, true);
    }
  };

  // Paper bend: ease each card's curl toward 1 while hovered, back to 0 after;
  // the filter is only attached while it is doing something
  const bend = (dt: number) => {
    for (const c of cards) {
      const goal = c === hovered && !still && s.curl > 0 ? 1 : 0;
      if (c.curl === goal) continue;
      c.curl += (goal - c.curl) * ease(goal ? 0.12 : 0.2, dt);
      if (Math.abs(goal - c.curl) < 0.004) c.curl = goal;
      if (c.curl === 0) {
        c.tile.style.filter = '';
        continue;
      }
      const t = c.curl;
      c.turb!.setAttribute('baseFrequency', `${(0.0055 * s.curlSize).toFixed(5)} ${(0.0085 * s.curlSize).toFixed(5)}`);
      c.disp!.setAttribute('scale', (s.curl * t * t * (3 - 2 * t)).toFixed(2));
      c.tile.style.filter = `url(#ipx-paper-${cards.indexOf(c)})`;
    }
  };
  // Once bent, the folds drift gently while the cursor rests on the card
  const driftTurb = () => {
    const c = hovered;
    if (!c || c.curl < 1 || still || !s.curl) return;
    const k = 1 + Math.sin(time * 0.9) * 0.18;
    c.turb!.setAttribute('baseFrequency', `${(0.0055 * s.curlSize * k).toFixed(5)} ${(0.0085 * s.curlSize * (2 - k)).toFixed(5)}`);
  };

  // Scrolling back past the start just holds the swarm
  const clampTarget = () => (target = Math.max(0, target));

  bindInput(stage, {
    wheel: (dx, dy) => {
      target += (Math.abs(dy) > Math.abs(dx) ? dy : dx) * s.wheel;
      clampTarget();
    },
    move: (dx, dy) => {
      target -= (dy + dx * 0.5) * 2;
      clampTarget();
    },
    up: (vx, vy, moved, e) => {
      if (moved) {
        target -= (vy + vx * 0.5) * 0.35;
        clampTarget();
      } else {
        const c = cardAt(e.clientX, e.clientY);
        if (c) openFocus(c.item, c.tile.getBoundingClientRect());
      }
    },
    hover: (x, y) => {
      setHover(cardAt(x, y));
      look.tx = (x / window.innerWidth) * 2 - 1;
      look.ty = (y / window.innerHeight) * 2 - 1;
    },
  });
  stage.addEventListener('pointerleave', () => setHover(null));
  window.addEventListener('keydown', (e) => {
    const by: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in by)) return;
    e.preventDefault();
    target += by[e.key] * s.gather * 0.25;
    clampTarget();
  });

  loop((dt) => {
    time += dt;
    // Once gathered, the ring turns slowly on its own
    if (!still && travel > s.gather * 0.9) idle += dt * s.idle;
    travel += (target - travel) * (still ? 1 : ease(s.smoothing, dt));
    look.x += (look.tx - look.x) * ease(0.3, dt);
    look.y += (look.ty - look.y) * ease(0.3, dt);
    place(dt);
    bend(dt);
    driftTurb();
  });

  build();
  layout();
  window.addEventListener('resize', layout);
  return {
    refresh() {
      if (cards.length !== Math.round(s.count)) build();
      layout();
    },
  };
}
