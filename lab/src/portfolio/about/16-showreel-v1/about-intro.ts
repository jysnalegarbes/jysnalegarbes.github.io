/*
  About page opening (Figma 66:95). Scroll-scrubbed while the stage is pinned:
    rest   (1:142)  "hi! NICE TO MEET YOU", portrait hidden
    split  (1:190)  the line splits from the middle, portrait opens between
    expand (62:2)   text keeps leaving, portrait grows and recentres
    full            portrait fills the screen, text is off screen
  While it grows, the portrait ripples with scroll speed and develops as a
  grainy ink print, which stays until the wipe covers it (portrait-expand.ts).
    wipe            the full-strength portrait gives way to #141918 through
                    the Codrops noise wipe, bottom → top (about-wipe.ts),
                    into the first text section (1:384)
  The header switches to its dark colours once the wipe has covered it.
    reel (2026-12-16) between full and wipe, the scroll holds for reel.hold px
                    (portrait-expand.json, ~3 wheel notches) while the
                    showreel (scripts/about-reel) fades in over the portrait
                    and plays; it keeps playing under the wipe and pauses
                    once covered. Not with reduced motion.

  Text positions are relative to the portrait edges, in em, taken from the
  Figma frames, so desktop lands on the frames and mobile scales with its
  smaller heading. Scroll drives a target progress; the shown progress eases
  toward it time-based, so wheel notches don't step.
*/
import { mountAboutWipe } from './about-wipe';
import { mountPortraitExpand } from './portrait-expand';
import portraitDefaults from '../config/portrait-expand.json';

// Scroll progress at which each state is reached
const K_SPLIT = 0.15;
const K_EXPAND = 0.42;
const K_FULL = 0.66;
// The wipe's start and end, edge width and noise scale come from
// portrait-expand.json (wipe), live in the /about/?tweak panel

// Gaps between the portrait and the text, in em (Figma 1:190 and 62:2)
const GAP_SPLIT = { left: 0.205, right: 0.36 };
const GAP_EXPAND = { left: 0.68, right: 0.6 };

// Portrait in Figma px: split 154×87 (height relative to the 110px heading),
// expand 1090×613 on desktop
const SPLIT_H_EM = 87 / 110;
const RATIO = 1090 / 613;
const EXPAND_W = 1090;

const SMOOTHING = 0.09; // seconds

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

interface Rect {
  w: number;
  h: number;
  cx: number;
  cy: number;
}

export function mountAboutIntro(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('[data-about-stage]');
  const media = section.querySelector<HTMLElement>('[data-about-media]');
  const left = section.querySelector<HTMLElement>('[data-about-half="left"]');
  const right = section.querySelector<HTMLElement>('[data-about-half="right"]');
  const canvas = section.querySelector<HTMLCanvasElement>('[data-about-wipe]');
  const black = section.querySelector<HTMLElement>('[data-about-black]');
  const reel = section.querySelector<HTMLVideoElement>('[data-about-reel]');
  if (!stage || !media || !left || !right || !black) return;
  const wipe = canvas ? mountAboutWipe(canvas) : null;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = window.matchMedia('(min-width: 1024px)');

  // Ripple + Ink Develop on the portrait while it grows (portrait-expand.ts)
  const fx = reduced ? null : mountPortraitExpand(media, () => shown >= 0 && render(shown));

  section.classList.add('is-scrub');

  // Showreel hold: px of scroll at K_FULL during which the progress stays put
  const reelSettings = () => fx?.settings.reel ?? portraitDefaults.reel;
  const useReel = !!reel && !reduced;
  let holdPx = -1;
  function applyHold() {
    const h = useReel ? Math.max(0, reelSettings().hold) : 0;
    if (h === holdPx) return;
    holdPx = h;
    section.style.height = h ? `calc(450svh + ${h}px)` : '';
  }
  applyHold();
  let reelOn = false;
  let reelHideTimer = 0;
  let reelLoaded = false;
  function showReel(on: boolean) {
    if (!reel || on === reelOn) return;
    reelOn = on;
    const s = reelSettings();
    window.clearTimeout(reelHideTimer);
    if (on) {
      if (getComputedStyle(reel).opacity === '0') reel.currentTime = 0;
      reel.style.transition = `opacity ${s.fadeIn}s ease`;
      reel.style.visibility = 'visible';
      reel.style.opacity = '1';
      reel.play().catch(() => {});
    } else {
      reel.style.transition = `opacity ${s.fadeOut}s ease`;
      reel.style.opacity = '0';
      reelHideTimer = window.setTimeout(() => {
        reel.pause();
        reel.style.visibility = 'hidden';
      }, s.fadeOut * 1000 + 50);
    }
  }

  let W = 0;
  let H = 0;
  let em = 0;
  let restL = 0; // right edge of "hi! NICE TO" at rest
  let restR = 0; // left edge of "MEET YOU" at rest
  let states: Rect[] = [];

  function measure() {
    left!.style.transform = '';
    right!.style.transform = '';
    const box = stage!.getBoundingClientRect();
    W = box.width;
    H = box.height;
    em = parseFloat(getComputedStyle(left!).fontSize);
    const l = left!.getBoundingClientRect();
    const r = right!.getBoundingClientRect();
    restL = l.right - box.left;
    restR = r.left - box.left;
    const textY = r.top + r.height / 2 - box.top;

    const splitH = SPLIT_H_EM * em;
    let expandW: number;
    if (desktop.matches) {
      expandW = EXPAND_W * (W / 1920);
    } else {
      const gutter = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 24;
      expandW = W - 2 * gutter;
    }
    states = [
      { w: 0, h: 0, cx: W / 2, cy: textY },
      { w: splitH * RATIO, h: splitH, cx: W / 2, cy: textY },
      { w: expandW, h: expandW / RATIO, cx: W / 2, cy: H / 2 },
      { w: W, h: H, cx: W / 2, cy: H / 2 },
    ];
    wipe?.resize(W, H);
    fx?.resize(W, H);
  }

  function portrait(p: number): Rect {
    let a: Rect, b: Rect, t: number;
    if (p <= K_SPLIT) [a, b, t] = [states[0], states[1], seg(p, 0, K_SPLIT)];
    else if (p <= K_EXPAND) [a, b, t] = [states[1], states[2], seg(p, K_SPLIT, K_EXPAND)];
    else [a, b, t] = [states[2], states[3], seg(p, K_EXPAND, K_FULL)];
    const e = ease(t);
    return {
      w: lerp(a.w, b.w, e),
      h: lerp(a.h, b.h, e),
      cx: lerp(a.cx, b.cx, e),
      cy: lerp(a.cy, b.cy, e),
    };
  }

  // Text offsets: at rest 0, afterwards held at a gap outside the portrait.
  // Interpolating the gap with the same easing keeps it glued to the edges.
  function textShift(p: number, img: Rect) {
    const g =
      p <= K_SPLIT
        ? GAP_SPLIT
        : {
            left: lerp(GAP_SPLIT.left, GAP_EXPAND.left, ease(seg(p, K_SPLIT, K_EXPAND))),
            right: lerp(GAP_SPLIT.right, GAP_EXPAND.right, ease(seg(p, K_SPLIT, K_EXPAND))),
          };
    const dl = img.cx - img.w / 2 - g.left * em - restL;
    const dr = img.cx + img.w / 2 + g.right * em - restR;
    if (p >= K_SPLIT) return { dl, dr };
    // Rest → split: the halves start touching (dx 0) and ease out to the gap
    const t = ease(seg(p, 0, K_SPLIT));
    const split = portrait(K_SPLIT);
    const sl = split.cx - split.w / 2 - GAP_SPLIT.left * em - restL;
    const sr = split.cx + split.w / 2 + GAP_SPLIT.right * em - restR;
    return { dl: sl * t, dr: sr * t };
  }

  function render(p: number) {
    const img = portrait(p);
    media!.style.width = `${img.w}px`;
    media!.style.height = `${img.h}px`;
    media!.style.transform = `translate3d(${img.cx - img.w / 2}px, ${img.cy - img.h / 2}px, 0)`;
    media!.style.visibility = img.w < 0.5 ? 'hidden' : 'visible';
    fx?.render(seg(p, 0, K_FULL), img);

    const { dl, dr } = textShift(p, img);
    left!.style.transform = `translate3d(${dl}px, 0, 0)`;
    right!.style.transform = `translate3d(${dr}px, 0, 0)`;

    // Wipe: the canvas while it runs, then a plain black layer (also the
    // no-WebGL fallback, as a straight edge rising from the bottom)
    const ws = fx?.settings.wipe ?? portraitDefaults.wipe;
    wipe?.shape(ws);
    const wStart = ws.start;
    const w = seg(p, wStart, Math.max(wStart + 0.01, ws.end));
    const running = w > 0 && w < 1;
    if (canvas) canvas.style.visibility = wipe && running ? 'visible' : 'hidden';
    if (wipe && running) wipe.draw(w);
    if (w >= 1) {
      black!.style.visibility = 'visible';
      black!.style.clipPath = 'none';
    } else if (!wipe && w > 0) {
      black!.style.visibility = 'visible';
      black!.style.clipPath = `inset(${(1 - ease(w)) * 100}% 0 0 0)`;
    } else {
      black!.style.visibility = 'hidden';
    }

    // Showreel: from the hold until the wipe has covered the screen
    if (useReel) {
      if (!reelLoaded && p > K_SPLIT) {
        reelLoaded = true;
        reel!.preload = 'auto';
        reel!.load();
      }
      showReel(inHold || (p >= K_FULL && w < 0.97));
    }

    // Dark header once the wipe has passed the top of the screen
    document.body.classList.toggle('is-header-dark', w >= 0.92);
  }

  let inHold = false;
  function target() {
    applyHold();
    const box = section.getBoundingClientRect();
    const run = box.height - H - holdPx;
    let s = -box.top;
    // The hold: progress stops at K_FULL for holdPx of scroll
    const sFull = K_FULL * run;
    inHold = holdPx > 0 && s >= sFull && s < sFull + holdPx;
    if (s >= sFull + holdPx) s -= holdPx;
    else if (s > sFull) s = sFull;
    const p = run > 0 ? clamp(s / run) : 0;
    if (!reduced) return p;
    // Reduced motion: no scrubbed movement, jump between the Figma states
    const keys = [0, K_SPLIT, K_EXPAND, K_FULL, 1];
    return keys.reduce((best, k) => (Math.abs(k - p) < Math.abs(best - p) ? k : best), 0);
  }

  let shown = -1;
  let goal = 0;
  let raf = 0;
  let last = 0;

  function tick(now: number) {
    // rAF stamps can come a hair before the performance.now() that asked
    // for them: never step backwards
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;
    shown += (goal - shown) * (1 - Math.exp(-dt / SMOOTHING));
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    render(shown);
    raf = shown === goal ? 0 : requestAnimationFrame(tick);
  }

  function onScroll() {
    goal = target();
    if (reduced || shown < 0) {
      shown = goal;
      render(shown);
      return;
    }
    if (!raf && goal !== shown) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function onResize() {
    measure();
    goal = target();
    shown = goal;
    render(shown);
  }

  measure();
  onScroll();
  document.fonts?.ready.then(onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  desktop.addEventListener('change', onResize);
}
