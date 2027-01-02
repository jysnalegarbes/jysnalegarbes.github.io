// The laptop and the phone: real pages on 3D glass.
// Each screen is an HTML layer warped onto the four corners of its glass on every frame, so it keeps the
// angle and the tilt of the device. The pages come from site/, a copy of the published portfolio.
export const SITE = 'https://jaysonalegarbes.com';

// slug = case study, demo = live build, art = screenshot
export const PROJECTS = [
  { slug: 'ferrum', demo: 'ferrum', art: 'ferrum-desk.webp', title: 'Ferrum', text: 'A full online store for a supplements and sportswear brand, from shop to checkout.' },
  { slug: 'casa-sole', demo: 'casa-sole', art: 'casa-sole-desk.webp', title: 'Casa Sole', text: 'A homepage for a waterfront café and Italian restaurant, with a WebGL water ripple.' },
  { slug: 'westhills-group', demo: 'westhills', art: 'westhills-group-desk.webp', title: 'Westhills', text: 'A responsive site for a financial advisory firm, from Figma prototype to live build.' },
  { slug: 'agos', demo: 'agos', art: 'agos-desk.webp', title: 'Agos', text: 'A landing page for a plumbing and fire protection company, with GSAP motion.' },
  { slug: 'workonek', demo: 'workonek', art: 'workonek-desk.webp', title: 'Workonek', text: 'A staffing agency landing page that speaks to employers and job seekers at once.' },
  { slug: 'wykend-devs', demo: 'wykend-devs', art: 'wykend-devs-desk.webp', title: 'Wykend Devs', text: 'A landing page for a small web studio: cobalt type, 3D buttons and stacked cards.' },
  { slug: 'tattoo-aesthetics', demo: 'tattoo-aesthetics', art: 'tattoo-aesthetics-desk.webp', title: 'Tattoo & Aesthetics', text: 'A one-page site for a tattoo studio and skin clinic, told in full-screen sections.' },
];
// beyond design: the three things (and the photos) from my About page. focus = where the crop sits, and how tight
export const BEYOND = [
  { title: 'Hiking', art: 'beyond/hiking.jpg', focus: [.5, .6, 1], text: 'Outside design, I enjoy exploring new trails.' },
  { title: 'Billiards', art: 'beyond/billiards.jpg', focus: [.5, .72, 1], text: 'I love challenging my friends to a game whenever I get the chance.' },
  { title: 'Aquariums', art: 'beyond/aquarium.jpg', focus: [.42, .6, 1], text: "I spend unreasonable hours admiring them on Reels. I don't have one yet, but apparently watching other people's tanks counts as research." },
];
const OWN = { slug: 'portfolio', art: 'portfolio-desk.jpg', title: 'My portfolio', live: '/classic/?loader=0' };
export const TOOLS = [
  ['pdf', 'PDF Studio'], ['pdf-compress', 'PDF Compressor'], ['image', 'Image Converter'], ['background', 'Background Remover'],
  ['upscale', 'Image Upscaler'], ['mockup', 'Mockup Generator'], ['layers', 'Image to Layers'],
];
export const GAMES = [['world', 'Block World'], ['warp', 'Warp Run'], ['stack', 'Sky Stack'], ['cut', 'Cut it out'], ['lights', 'Lights out'], ['runner', 'Grid runner'], ['knock', 'Knock it down']];
export const liveOf = p => p.live || `/demos/${p.demo}/index.html`;
const caseOf = p => `/work/${p.slug}/`;
const SHELF = [...PROJECTS, OWN];
export const WALL = '#dfe5df';

const tile = (path, img, name) => `<button data-path="${path}"><img src="${img}" alt=""><b>${name}</b></button>`;
const HOME = {
  laptop: `<section><h2>Personal Projects</h2><div class="shelf">${SHELF.map(p => tile(liveOf(p), `brand/${p.art}`, p.title)).join('')}</div></section>
    <section><h2>Tools I made my own</h2><div class="shelf small">${TOOLS.map(([id, name]) => tile(`/tools/${id}/`, `brand/tools/${id}.jpg`, name)).join('')}</div></section>`,
  phone: `<h2>Game room</h2><div class="apps">${GAMES.map(([id, name]) => tile(`/from-the-reels/#play/${id}`, `brand/games/${id}.svg`, name)).join('')}${tile('/from-the-reels/#play', 'brand/games/all.svg', 'All games')}${tile('/from-the-reels/', 'brand/wave.png', 'My reels')}</div>`,
};
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500 8 12l6.500 6.500"/></svg>';

export const CSS = `
  .glass{position:fixed;left:0;top:0;transform-origin:0 0;overflow:hidden;background:${WALL};color:#141918;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s;font:17px/1.4 Archivo,sans-serif}
  .glass.on{opacity:1;visibility:visible;transition:opacity .3s}
  .glass iframe{position:absolute;left:0;border:0;width:100%;background:#fff}
  .glass .home{position:absolute;inset:0;overflow:auto} .glass .home[hidden],.glass iframe[hidden]{display:none}
  #ui .glass button,#ui .glass a{text-align:left}
  .glass .home h2{font:italic 700 34px/1.1 Slip,serif}
  .glass svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}
  .glass .shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:22px 22px;margin:16px 0 30px} .glass .shelf.small{grid-template-columns:repeat(7,1fr);gap:18px;margin-bottom:0}
  .glass .shelf img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:10px;box-shadow:0 1px 2px rgba(20,25,24,.25),0 10px 22px rgba(20,25,24,.16);transition:transform .25s cubic-bezier(.2,.8,.2,1)}
  .glass .shelf.small img{aspect-ratio:3/2;object-fit:contain;background:#fff} .glass .shelf b{display:block;margin-top:9px} .glass .shelf.small b{font-size:15px;line-height:1.25}
  .glass .shelf button:hover img,.glass .apps button:hover img{transform:translateY(-4px)}
  #glass-laptop .home{top:58px;padding:30px 44px} #glass-laptop iframe{top:58px;height:calc(100% - 58px)}
  .glass .bar{position:absolute;left:0;right:0;top:0;height:58px;display:flex;align-items:center;gap:10px;padding:0 14px;background:#141918;color:#e1e8e8}
  #ui .glass .bar button,#ui .glass .bar a{height:38px;display:flex;align-items:center;padding:0 16px;border-radius:999px;font-weight:700}
  #ui .glass .bar .round{width:38px;padding:0;justify-content:center} #ui .glass .bar :is(button,a):hover{background:#2b3533}
  .glass .bar .where{flex:1;height:38px;line-height:38px;padding:0 18px;border-radius:999px;background:#26302e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .glass .bar .pair{display:flex;border-radius:999px;background:#26302e} #ui .glass .bar .pair [aria-pressed="true"]{background:#0fb12a;color:#06120a}
  .glass .bar [hidden],.glass .bar .pair[hidden]{display:none!important}
  #glass-phone{border-radius:46px;background:#141918;color:#e1e8e8} #glass-phone iframe{top:0;height:calc(100% - 34px);background:#141918}
  #glass-phone .home{padding:84px 26px 30px;bottom:34px} #glass-phone h2{font-size:42px;margin-bottom:30px}
  .glass .apps{display:grid;grid-template-columns:repeat(3,1fr);gap:32px 18px} #ui .glass .apps button{text-align:center;font-size:14px;line-height:1.2}
  .glass .apps img{display:block;width:100%;aspect-ratio:1;border-radius:24px;background:#22302c;margin-bottom:8px;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
  .glass .apps button:last-child img{background:#0fb12a;object-fit:contain;padding-top:8px}
  #ui .glass .pill{position:absolute;left:0;right:0;bottom:0;height:34px;padding:0;background:#141918} .glass .pill::after{content:'';position:absolute;left:50%;top:14px;width:132px;height:5px;margin-left:-66px;border-radius:9px;background:#e1e8e8}
  /* on a phone the page leaves the device and takes the window, straight and at its own mobile size */
  #ui .glass.flat{top:calc(68px + env(safe-area-inset-top));bottom:0;width:100%;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.5);translate:0 40px;transition:opacity .3s,translate .45s cubic-bezier(.2,.8,.2,1),visibility 0s .45s} #ui .glass.flat.on{translate:0 0;transition:opacity .3s,translate .45s cubic-bezier(.2,.8,.2,1)}
  .flat .pill{display:none} #glass-phone.flat iframe{height:100%} #glass-laptop.flat .home{padding:24px 18px 40px} .flat .home h2{font-size:28px}
  .flat .shelf,.flat .shelf.small{grid-template-columns:1fr 1fr;gap:20px 14px} .flat .bar:has(.pair:not([hidden])) .where{display:none} .flat .bar .pair{margin:0 auto}
  @media (prefers-reduced-motion:reduce){.glass,#ui .glass.flat,#ui .glass.flat.on,.glass img{transition:none}}`;

// the warp that puts a w x h box onto four points (top left, top right, bottom right, bottom left)
function warp(w, h, [a, b, c, d]) {
  const dx1 = b.x - c.x, dx2 = d.x - c.x, sx = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, sy = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det;
  return `matrix3d(${[(b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w, (d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h, 0, 0, 1, 0, a.x, a.y, 0, 1].join()})`;
}

export function screens({ THREE, camera, glass, host, on }) {
  const START = { laptop: '', phone: '/from-the-reels/' }; // where each opens. The phone only opens once a notification is tapped (play.js)
  const SIZE = { laptop: [1440, 900], phone: [392, 823] }, all = {};
  let live = null, still = 0;
  for (const id of ['laptop', 'phone']) {
    const el = document.createElement('div'); el.className = 'glass'; el.id = `glass-${id}`;
    el.setAttribute('role', 'region'); el.setAttribute('aria-label', id === 'laptop' ? 'Laptop: websites and tools' : 'Phone: games and reels');
    el.innerHTML = (id === 'laptop' ? `<div class="bar"><button class="round" data-home aria-label="All websites and tools">${BACK}</button><span class="where"></span>
        <span class="pair"><button data-view="live">Live site</button><button data-view="case">Case study</button></span><a class="round" data-out target="_blank" rel="noopener" aria-label="Open in a new tab">${ARROW}</a></div>` : '')
      + `<div class="home">${HOME[id]}</div>` + (id === 'phone' ? '<button class="pill" data-home aria-label="Phone home screen"></button>' : '');
    host.append(el);
    const s = all[id] = { el, frame: null, path: '', wait: 0, last: null, $: q => el.querySelector(q) };
    [s.w, s.h] = SIZE[id];
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('home' in b.dataset) show(id, '');
      else if (b.dataset.path) { show(id, b.dataset.path); on.tap(); }
      else if (b.dataset.view) { const p = SHELF.find(p => s.path === liveOf(p) || s.path === caseOf(p)); show(id, b.dataset.view === 'live' ? liveOf(p) : caseOf(p)); on.tap(); }
    });
    if (id === 'phone') el.addEventListener('pointermove', e => on.lean(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
  }

  function label(id) {
    const s = all[id]; if (id !== 'laptop') return;
    const project = SHELF.find(p => s.path === liveOf(p) || s.path === caseOf(p));
    s.$('.round[data-home]').hidden = s.$('[data-out]').hidden = !s.path; s.$('.pair').hidden = !project;
    s.$('.where').textContent = s.path ? 'jaysonalegarbes.com' + s.path.replace(/index\.html$/, '').replace(/\?.*$/, '') : 'jaysonalegarbes.com';
    if (s.path) s.$('[data-out]').href = SITE + s.path;
    if (project) for (const v of ['live', 'case']) s.$(`[data-view="${v}"]`).setAttribute('aria-pressed', (v === 'live') === (s.path === liveOf(project)));
  }
  function show(id, path) {
    const s = all[id];
    s.frame?.remove(); s.frame = null; s.path = path; s.$('.home').hidden = !!path; label(id);
    if (!path) return;
    const f = s.frame = document.createElement('iframe'); f.title = id === 'laptop' ? 'Website preview' : 'Game'; f.allow = 'autoplay; fullscreen';
    f.addEventListener('load', () => {
      const w = f.contentWindow; let at; try { at = w.location; at.pathname; } catch { return; } // an outside page: leave it alone
      if (at.protocol === 'about:') return;
      if (at.pathname.startsWith('/tools/') && at.pathname !== '/tools/') w.document.documentElement.classList.add('is-embed'); // the site's own look for embedded tools
      s.path = at.pathname + (at.pathname === '/classic/' ? '?loader=0' : '') + (id === 'phone' ? at.hash : ''); label(id);
      if (id === 'laptop') w.addEventListener('keydown', e => { if (e.key === 'Escape' && !w.document.querySelector('dialog[open]')) on.close(); });
      else w.addEventListener('pointermove', e => on.lean(e.clientX / w.innerWidth - .5, e.clientY / w.innerHeight - .5));
      w.focus();
    });
    f.src = path; s.$('.home').after(f);
  }

  const corner = new THREE.Vector3();
  function corners(id) {
    const m = glass[id], { width: w, height: h } = m.geometry.parameters; m.updateWorldMatrix(true, false);
    return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => { corner.set(x * w / 2, y * h / 2, 0).applyMatrix4(m.matrixWorld).project(camera); return { x: (corner.x + 1) / 2 * innerWidth, y: (1 - corner.y) / 2 * innerHeight }; });
  }
  return {
    get live() { return live; },
    get calm() { return !!live && still > 20; }, // open and not moving: the room behind can draw less often
    path: id => all[id].path,
    show,
    open(id, path, wait) { live = id; still = 0; all[id].last = null; all[id].wait = wait ?? { laptop: 1.15, phone: .85 }[id]; if (path !== undefined || !all[id].path) show(id, path ?? START[id]); }, // the lid opens and the phone lifts first
    close(id) { if (live === id) live = null; const s = all[id]; s.el.classList.remove('on'); s.last = null; setTimeout(() => { if (live !== id) show(id, ''); }, 320); },
    step(dt) {
      if (!live) return;
      const s = all[live];
      if ((s.wait -= dt) <= 0) s.el.classList.add('on');
      const flat = innerWidth < 760 || innerHeight < 500; s.el.classList.toggle('flat', flat);
      if (flat) { s.el.style.width = s.el.style.height = s.el.style.transform = ''; s.last = null; if (s.wait <= 0) still++; return; }
      const c = corners(live);
      if (s.last && c.every((p, i) => Math.hypot(p.x - s.last[i].x, p.y - s.last[i].y) < .15)) { still++; return; }
      still = 0; s.last = c;
      s.el.style.width = s.w + 'px'; s.el.style.height = s.h + 'px'; s.el.style.transform = warp(s.w, s.h, c);
    },
  };
}
