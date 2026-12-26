// Every template exposes window.draw(t) (seek-safe). ?before = effect off, ?t= = one still.
const Q = new URLSearchParams(location.search), BEFORE = Q.has('before');
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// The layout is a fixed 1920 x 980 stage: shrink it to fit smaller windows.
const fit = () => { document.documentElement.style.zoom = Math.min(1, innerWidth / 1920); };
addEventListener('resize', fit); fit();
function start(draw) {
  window.draw = draw;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches ? 6 : null;
  if (Q.has('t') || still !== null) { draw(Q.has('t') ? +Q.get('t') : still); return; }
  const t0 = performance.now(); (function loop(now) { draw(Math.max(0, (now - t0) / 1000) % 12); requestAnimationFrame(loop); })(t0);
}
