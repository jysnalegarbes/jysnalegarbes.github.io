// Trial looks for the laptop's home screen: ?desk=mat | index | board. Without it the screen is unchanged.
// All three share one idea: one project is "up", the rest are picked from a list, tools sit in their own place.
const ICON = {
  pdf: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  'pdf-compress': 'M12 3v6m0 0-3-3m3 3 3-3M12 21v-6m0 0-3 3m3-3 3 3M4 12h16',
  image: 'M4 8h13m0 0-3-3m3 3-3 3M20 16H7m0 0 3-3m-3 3 3 3',
  background: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M5 20c1-4 4-6 7-6s6 2 7 6M3 3v3M3 3h3M21 3v3M21 3h-3',
  upscale: 'M14 4h6v6M20 4l-7 7M4 12v8h8v-8z',
  mockup: 'M3 5h14v10H3zM1 19h15M18 9h4v11h-4z',
  layers: 'm12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
};
const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;
const NOMOB = 'portfolio';

export function desk({ shelf, tools, liveOf, caseOf }) {
  const look = new URLSearchParams(location.search).get('desk');
  if (!['mat', 'index', 'board'].includes(look)) return null;

  const tool = ([id, name]) => `<button class="tool" data-path="/tools/${id}/">${icon(id)}<span>${name}</span></button>`;
  const go = '<div class="go2"><button class="solid" data-live>Open the site</button><button class="line" data-case>Case study</button></div>';
  const who = '<header><img src="brand/logo.svg" alt=""><span><b>Jayson Alegarbes</b><i>Still making things</i></span></header>';
  const shot = '<button class="shot" data-live aria-label="Open the site"><img data-art alt=""></button>';

  const html = {
    mat: `${who}
      <figure class="print">${shot}</figure>
      <div class="about"><h2 data-title></h2><p data-text></p>${go}</div>
      <img class="me" src="brand/point.png" alt="">
      <div class="strip">${shelf.map((p, i) => `<button class="mini" data-pick="${i}"><img src="brand/${p.art}" alt=""><b>${p.title}</b></button>`).join('')}</div>
      <div class="tray">${tools.map(tool).join('')}</div>`,
    index: `${who}
      <div class="list">${shelf.map((p, i) => `<button data-pick="${i}"><small>${String(i + 1).padStart(2, '0')}</small><span>${p.title}</span></button>`).join('')}</div>
      <figure class="print">${shot}</figure>
      <div class="about"><h2 data-title></h2><p data-text></p>${go}</div>
      <div class="tray"><i>Free tools</i>${tools.map(tool).join('')}</div>`,
    board: `<aside>${who}
        <h3>Projects</h3>${shelf.map((p, i) => `<button class="layer" data-pick="${i}"><img src="brand/${p.art}" alt=""><span>${p.title}</span></button>`).join('')}
        <h3>Tools</h3><div class="tray">${tools.map(([id, name]) => `<button class="tool" data-path="/tools/${id}/" title="${name}" aria-label="${name}">${icon(id)}</button>`).join('')}</div></aside>
      <div class="boards">
        <figure class="print"><em>Desktop</em>${shot}<u></u><u></u><u></u><u></u></figure>
        <figure class="mob"><em>Mobile</em><img data-mob alt=""></figure>
      </div>
      <span class="cursor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 3 16 7-7 2-3 7z"/></svg><b>Jayson</b></span>
      <div class="about"><span><h2 data-title></h2><p data-text></p></span>${go}</div>`,
  }[look];

  function wire(el) {
    const root = el.querySelector('.d'), q = s => root.querySelector(s);
    const pick = i => {
      const p = shelf[i];
      q('[data-art]').src = `brand/${p.art}`;
      q('[data-title]').textContent = p.title;
      q('[data-text]').textContent = p.text || 'The site you are inside right now, the version before this room.';
      for (const b of root.querySelectorAll('[data-live]')) b.dataset.path = liveOf(p);
      q('[data-case]').hidden = p.slug === NOMOB; q('[data-case]').dataset.path = caseOf(p);
      const mob = q('.mob'); if (mob) { mob.hidden = p.slug === NOMOB; if (!mob.hidden) q('[data-mob]').src = `brand/mob/${p.slug}.webp`; }
      for (const b of root.querySelectorAll('[data-pick]')) b.setAttribute('aria-pressed', +b.dataset.pick === i);
    };
    root.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) pick(+b.dataset.pick); });
    pick(0);
  }

  return { html: `<div class="d d-${look}">${html}</div>`, wire, css: CSS };
}

const CSS = `
  #glass-laptop.desk .home{top:0;padding:0} #glass-laptop.desk:not(.browsing) .bar{display:none}
  .d{position:relative;width:100%;height:100%;overflow:hidden}
  .d figure{margin:0} .d h2,.d p{margin:0}
  #ui .glass .d button{padding:0;cursor:pointer}
  .d header{position:absolute;display:flex;align-items:center;gap:14px} .d header img{height:52px}
  .d header b{display:block;font-size:22px;line-height:1.15} .d header i{display:block;font:italic 500 20px/1.2 Slip,serif;opacity:.75}
  .d .shot{display:block;width:100%;height:100%} .d .shot img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
  .d .about h2{font:italic 700 60px/1.05 Slip,serif} .d .about p{font-size:22px;line-height:1.45}
  .d .go2{display:flex;flex-wrap:wrap;gap:12px}
  #ui .glass .d .go2 button{height:56px;padding:0 28px;border-radius:999px;font-weight:700;font-size:19px;border:2px solid currentColor}
  #ui .glass .d .go2 .solid{background:#0fb12a;border-color:#0fb12a;color:#06120a} .d .go2 [hidden],.d .mob[hidden]{display:none}
  #ui .glass .d .tool{display:flex;align-items:center;justify-content:center;gap:9px}

  /* cutting mat: prints on a designer's mat */
  .d-mat{color:#eef5ee;background-color:#123b2c;background-image:linear-gradient(rgba(220,245,225,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(220,245,225,.16) 1px,transparent 1px),linear-gradient(rgba(220,245,225,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(220,245,225,.06) 1px,transparent 1px);background-size:200px 200px,200px 200px,40px 40px,40px 40px;background-position:39px 39px}
  .d-mat header{left:60px;top:34px}
  .d-mat .print{position:absolute;left:60px;top:116px;width:840px;height:500px;padding:14px;background:#fff;rotate:-.8deg;box-shadow:0 22px 44px rgba(0,0,0,.45)}
  .d-mat .print::before,.d-mat .print::after{content:'';position:absolute;z-index:1;width:150px;height:34px;background:rgba(232,226,196,.85);top:-14px}
  .d-mat .print::before{left:-34px;rotate:-32deg;top:16px} .d-mat .print::after{right:-34px;rotate:32deg;top:16px}
  .d-mat .about{position:absolute;left:952px;right:56px;top:150px;display:grid;gap:22px;justify-items:start}
  .d-mat .me{position:absolute;right:44px;top:440px;height:206px;transform:scaleX(-1);filter:drop-shadow(0 10px 12px rgba(0,0,0,.4))}
  .d-mat .strip{position:absolute;left:60px;right:60px;top:656px;display:grid;grid-template-columns:repeat(8,1fr);gap:18px}
  #ui .glass .d-mat .mini{text-align:center;transition:translate .25s}
  .d-mat .mini img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border:5px solid #fff;box-shadow:0 8px 16px rgba(0,0,0,.4)}
  .d-mat .mini b{display:block;margin-top:8px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #ui .glass .d-mat .mini:hover{translate:0 -5px} #ui .glass .d-mat .mini[aria-pressed=true]{translate:0 -10px}
  .d-mat .mini[aria-pressed=true] img{border-color:#0fb12a}
  .d-mat .tray{position:absolute;left:60px;right:60px;bottom:24px;display:flex;justify-content:space-between;padding:8px;border-radius:999px;background:#0a2219}
  #ui .glass .d-mat .tool{height:46px;padding:0 16px;border-radius:999px;font-size:15px} #ui .glass .d-mat .tool:hover{background:#0fb12a;color:#06120a}

  /* index: an editorial contents page */
  .d-index header{left:56px;top:38px}
  .d-index .list{position:absolute;left:56px;top:128px;width:440px}
  #ui .glass .d-index .list button{display:flex;align-items:baseline;gap:16px;width:100%;height:76px;border-top:1px solid rgba(20,25,24,.25)}
  .d-index .list small{font-size:14px;font-weight:700;width:24px} .d-index .list span{font:italic 500 40px/76px Slip,serif;white-space:nowrap;transition:translate .3s cubic-bezier(.2,.8,.2,1)}
  .d-index .list button:hover span{translate:8px 0} .d-index .list button[aria-pressed=true] span{translate:16px 0;font-weight:800} .d-index .list button[aria-pressed=true] small{color:#087a1c}
  .d-index .print{position:absolute;left:540px;right:56px;top:40px;height:500px;border-radius:14px;overflow:hidden;box-shadow:0 24px 50px rgba(20,25,24,.22)}
  .d-index .about{position:absolute;left:540px;right:56px;top:564px;display:grid;grid-template-columns:1fr 1fr;gap:16px 36px;align-items:start} .d-index .about .go2{grid-column:1/-1}
  .d-index .tray{position:absolute;left:56px;right:56px;bottom:26px;display:flex;align-items:center;justify-content:space-between;padding-top:18px;border-top:3px solid #141918}
  .d-index .tray>i{font:italic 700 24px Slip,serif} #ui .glass .d-index .tool{font-size:15px;font-weight:600} #ui .glass .d-index .tool:hover{color:#087a1c}

  /* artboards: his design file, desktop and mobile side by side */
  .d-board{background:#d5ddd5 radial-gradient(rgba(20,25,24,.2) 1.3px,transparent 1.4px) 0 0/26px 26px}
  .d-board aside{position:absolute;left:0;top:0;bottom:0;width:300px;padding:0 16px;background:#141918;color:#e1e8e8}
  .d-board header{position:static;padding:22px 4px 10px} .d-board h3{margin:14px 8px 6px;font-size:14px;color:#8fa19b}
  #ui .glass .d-board .layer{display:flex;align-items:center;gap:12px;width:100%;height:58px;padding:0 8px;border-radius:10px;font-size:17px;font-weight:600}
  .d-board .layer img{width:56px;height:36px;border-radius:5px;object-fit:cover;object-position:top}
  #ui .glass .d-board .layer:hover{background:#26302e} #ui .glass .d-board .layer[aria-pressed=true]{background:#0fb12a;color:#06120a}
  .d-board .tray{display:grid;grid-template-columns:repeat(4,1fr);gap:8px} #ui .glass .d-board .tool{height:48px;border-radius:10px;background:#26302e} #ui .glass .d-board .tool:hover{background:#0fb12a;color:#06120a}
  .d-board .boards figure{position:absolute;top:96px;background:#fff;box-shadow:0 20px 40px rgba(20,25,24,.25)}
  .d-board figure em{position:absolute;left:0;top:-30px;font:700 15px Archivo,sans-serif;color:#087a1c}
  .d-board .print{left:344px;width:780px;height:520px;outline:2px solid #0fb12a}
  .d-board .print u{position:absolute;width:12px;height:12px;background:#fff;border:2px solid #0fb12a}
  .d-board u:nth-of-type(1){left:-7px;top:-7px} .d-board u:nth-of-type(2){right:-7px;top:-7px} .d-board u:nth-of-type(3){left:-7px;bottom:-7px} .d-board u:nth-of-type(4){right:-7px;bottom:-7px}
  .d-board .mob{left:1160px;width:240px} .d-board .mob img{display:block;width:100%;height:auto;max-height:520px;object-fit:cover;object-position:top}
  .d-board .cursor{position:absolute;left:1070px;top:590px;display:flex;align-items:flex-start;pointer-events:none} .d-board .cursor svg{fill:#0fb12a;stroke:#06120a;width:30px;height:30px}
  .d-board .cursor b{margin-top:22px;padding:4px 12px;border-radius:4px 14px 14px 14px;background:#0fb12a;color:#06120a;font-size:16px}
  .d-board .about{position:absolute;left:344px;right:40px;bottom:36px;display:flex;align-items:center;justify-content:space-between;gap:32px;padding:26px 30px;border-radius:20px;background:#eef3ee;box-shadow:0 12px 30px rgba(20,25,24,.18)}
  .d-board .about h2{font-size:44px} .d-board .about p{font-size:19px;max-width:560px;margin-top:6px} .d-board .about .go2{flex:none}

  /* a phone: the same pieces, stacked */
  .flat .d{height:auto;min-height:100%;padding:18px 16px 40px;display:flex;flex-direction:column;gap:18px;overflow:visible}
  .flat .d header,.flat .d .print,.flat .d .about,.flat .d .list,.flat .d .strip,.flat .d .tray,.flat .d aside{position:static;width:auto;height:auto;translate:none;rotate:none;left:auto;right:auto}
  .flat .d .print{aspect-ratio:16/10;padding:6px} .flat .d .about{display:grid;gap:12px} .flat .d .about h2{font-size:36px} .flat .d .about p{font-size:17px}
  .flat .d .me,.flat .d .cursor,.flat .d .mob,.flat .d figure em,.flat .d u{display:none}
  .flat .d .strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px} .flat .d .print::before,.flat .d .print::after{display:none} .flat .d .mini b{white-space:normal;font-size:13px}
  .flat .d .tray{display:flex;flex-wrap:wrap;gap:8px;border-radius:18px;justify-content:flex-start}
  .flat .d aside{order:3;margin:0 -16px -40px;padding:0 16px 40px} .flat .d-board .boards{order:1} .flat .d-board .about{order:2}
  .flat .d-board .about{box-shadow:none;padding:18px}
  @media (prefers-reduced-motion:reduce){.d *{transition:none!important}}`;
