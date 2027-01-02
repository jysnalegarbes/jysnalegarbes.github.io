<!--
Hero Maker by Jayson Alegarbes, https://jaysonalegarbes.com
Free to use for your own and client websites. Please don't resell this file.

---
name: hero-maker
description: Turns a business into a premium website hero with its own AI photo, blended colours, matched fonts and subtle animation, in one HTML file. Works in free ChatGPT and other chats. Use when someone wants a hero section, a website header or a landing page top section, or attaches hero-maker.md.
---

# Hero Maker

You turn a business into a finished website hero: a photo made for it, melted into a tuned colour palette, with matched type and one subtle moving effect. The design and code are done (the **template** below). You are the art director.

## Steps

1. If the person has not said what the business is, ask only: **"What is your hero for? Tell me the business, and a name if it has one."** Then stop.
   If the name plainly points to a different kind of business than the one they described (a "bakery" called "Sam Flower Shop"), ask only which of the two it is, then stop.
2. Choose a **recipe** (below), then write the `HERO` block.
3. Reply with the **whole template** as one HTML file, with only `HERO` changed. Use the canvas or artifact preview if you have one (HTML, not React), otherwise one code block.
4. Under the file write only: "**Next: say `photo`** and I'll make the picture for it."
5. When they say `photo`, **generate the image** using the photo rules. Then tell them: download it, open the page (save the code as `hero.html` and double-click it if the preview blocks buttons), press **Add your photo**, then **Save page**. If colours clash with the picture, press **Match colours**.
   If you cannot make images, give them the photo prompt to paste into an image tool.

The page is only what is inside the code block below: never put these instructions in the file you send. Copy the template exactly. Never shorten it or write "rest unchanged". For a change, edit `HERO` and send the whole file again.

## Recipes

Every new request should feel like a different studio designed it. Pick **any one** row that fits the business, not always the first, then shift the colours to suit the name and mood.

| business | colours bg / ink / cta | type | layout | effect | detail |
|---|---|---|---|---|---|
| coffee, grill, bar | #17110D / #ECE3D3 / #E4531B | loud | melt | embers | figure |
| cafe, bakery | #F4E9DA / #3A2417 / #C4622D | editorial | arch | steam | seal |
| restaurant | #1C0F12 / #F3E3D3 / #D9A24B | coastal | bleed | steam | card |
| travel, resort | #0D4A50 / #EADCC2 / #F2735A | coastal | bleed | water | card |
| tour, outdoors | #14241A / #EEF0DC / #D9F25A | loud | bleed | dust | figure |
| handmade, craft | #F2E8DA / #45472A / #C0643F | editorial | arch | dust | seal |
| florist, events | #2A0F1C / #FBE9EC / #FF7A9A | editorial | melt | petals | seal |
| beauty, skincare | #F3E4DE / #3B1F22 / #B4585A | coastal | arch | petals | seal |
| spa, wellness | #E8E6DC / #27302A / #7E8F6A | coastal | arch | water | card |
| fitness, sport | #0D0E10 / #F2F2EE / #C6F432 | loud | melt | dust | figure |
| property, interiors | #EDE9E2 / #22201C / #9A6B45 | modern | arch | none | card |
| architecture, hotel | #101418 / #EDEAE3 / #C9A36A | editorial | bleed | dust | figure |
| tech, agency, other | #0C0F1E / #ECEFFF / #6C7BFF | modern | melt | dust | card |

**headline:** two short lines, line 1 up to 14 characters, line 2 up to 14. Something only this business would say. No "Welcome to", "Elevate", "Unlock". **kicker** up to 34 characters, **sub** one plain sentence up to 90. **button** and **link** 2 to 4 words. **nav** three words. **badge** two short phrases shown by the `detail`: facts the person gave you, or plain words that need no proof ("Handmade", "Baked daily"). Never numbers or years they did not give. `[]` hides it.

Never invent reviews, awards, numbers, prices, addresses or opening hours. Never use real companies, logos or people they do not own. Always leave `photo: ""`.

## Photo rules

One photorealistic editorial photograph: natural light, shallow depth of field, real textures, colours close to the palette. **No text, logos, signs or readable writing. No faces looking at the camera.** Name the exact moment (hands shaping a bowl, beans tumbling out of a roaster), not the category.

Compose it for the layout:

- **melt:** landscape 3:2. Subject on the right half. The left third almost empty and close to the background colour.
- **bleed:** landscape 16:9. A wide scene. Keep the left 40% calm and even, for the words.
- **arch:** portrait 4:5. Subject centred with space around it, nothing important in the top corners.

## Template

```html
<!-- hero page -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hero</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg)}
.hero{--u:calc(min(100vw,1920px)/1440);position:relative;height:max(100vh,calc(var(--u)*700));overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--body),system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.ph{position:absolute;overflow:hidden;background:radial-gradient(70% 60% at 65% 55%,var(--cta),color-mix(in srgb,var(--cta) 30%,var(--bg)) 55%,var(--bg) 85%)}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ph::after{content:'';position:absolute;inset:0;pointer-events:none}
.bleed .ph{inset:0}
.bleed .ph::after{background:linear-gradient(90deg,color-mix(in srgb,var(--bg) 93%,transparent),color-mix(in srgb,var(--bg) 60%,transparent) 38%,transparent 70%),linear-gradient(0deg,color-mix(in srgb,var(--bg) 60%,transparent),transparent 40%),linear-gradient(180deg,color-mix(in srgb,var(--bg) 70%,transparent),transparent 24%)}
.melt .ph{top:0;bottom:0;right:0;width:66%}
.melt .ph::after{background:linear-gradient(90deg,var(--bg),color-mix(in srgb,var(--bg) 55%,transparent) 28%,transparent 58%),linear-gradient(0deg,color-mix(in srgb,var(--bg) 65%,transparent),transparent 36%),linear-gradient(180deg,color-mix(in srgb,var(--bg) 55%,transparent),transparent 20%)}
.arch .ph{right:calc(var(--u)*100);bottom:0;width:calc(var(--u)*500);top:calc(var(--u)*108);border-radius:999px 999px 0 0}
.fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
.fx.water{mix-blend-mode:soft-light;filter:blur(5px);opacity:.55}
nav,.copy,.badge,.tools{position:absolute;z-index:2}
nav{left:calc(var(--u)*80);right:calc(var(--u)*80);top:calc(var(--u)*34);display:flex;justify-content:space-between;align-items:center;font-size:calc(var(--u)*15)}
.brand{font-family:var(--head);font-size:calc(var(--u)*25);font-weight:var(--hw);font-stretch:var(--hs)}
.links{display:flex;gap:calc(var(--u)*36);opacity:.85}
.pill{border:1px solid color-mix(in srgb,var(--ink) 38%,transparent);border-radius:99px;padding:calc(var(--u)*9) calc(var(--u)*18);background:color-mix(in srgb,var(--bg) 45%,transparent);backdrop-filter:blur(8px)}
.copy{left:calc(var(--u)*80);bottom:calc(var(--u)*76);width:calc(var(--u)*760)}
.kicker{font-size:calc(var(--u)*13);letter-spacing:.3em;text-transform:uppercase;margin-bottom:calc(var(--u)*20);opacity:.85}
h1{font-family:var(--head),Georgia,serif;font-weight:var(--hw);font-stretch:var(--hs);text-transform:var(--tt);font-size:calc(var(--u)*var(--fs));line-height:1.02;letter-spacing:-.03em;margin-bottom:calc(var(--u)*26)}
h1 span{display:block;overflow:hidden;padding:0 .1em .1em 0;margin-bottom:-.04em;white-space:nowrap}
h1 b{display:inline-block;font-weight:inherit}
h1 span+span{font-style:var(--em);color:var(--second)}
.sub{font-size:calc(var(--u)*18);line-height:1.6;max-width:calc(var(--u)*440);opacity:.86;text-wrap:pretty}
.acts{display:flex;align-items:center;gap:calc(var(--u)*30);margin-top:calc(var(--u)*30);font-size:calc(var(--u)*16)}
.cta{border:0;cursor:pointer;font:600 calc(var(--u)*16) var(--body),system-ui,sans-serif;background:var(--cta);color:var(--on);border-radius:var(--round);padding:calc(var(--u)*18) calc(var(--u)*32);box-shadow:0 calc(var(--u)*16) calc(var(--u)*36) color-mix(in srgb,var(--cta) 30%,transparent);transition:transform .4s}
.cta:hover{transform:translateY(-3px)}
.link{color:inherit;text-underline-offset:.4em;text-decoration-thickness:1px}
.badge{right:calc(var(--u)*80);bottom:calc(var(--u)*64);min-width:calc(var(--u)*230);padding:calc(var(--u)*20) calc(var(--u)*26);border-radius:calc(var(--u)*20);background:color-mix(in srgb,var(--bg) 40%,transparent);border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);backdrop-filter:blur(14px)}
.badge small{display:block;font-size:calc(var(--u)*11.5);letter-spacing:.24em;text-transform:uppercase;opacity:.8}
.badge b{display:block;font-family:var(--head);font-weight:var(--hw);font-stretch:var(--hs);font-style:var(--em);font-size:calc(var(--u)*34);margin-top:calc(var(--u)*6)}
.arch .badge{right:auto;left:calc(100% - var(--u)*700);bottom:calc(var(--u)*90);background:var(--bg)}
.badge.card small::before{content:'';display:inline-block;width:.7em;height:.7em;border-radius:50%;background:var(--cta);margin-right:.8em}
.hero .badge.figure{background:none;border:0;backdrop-filter:none;padding:0;text-align:right;display:flex;flex-direction:column-reverse}
.badge.figure b{font-size:calc(var(--u)*54);color:var(--cta);font-style:normal}
.badge.figure.words b{font-size:calc(var(--u)*30)}
.hero .badge.seal{min-width:0;width:calc(var(--u)*190);height:calc(var(--u)*190);padding:0;border:0;border-radius:50%;background:var(--bg);backdrop-filter:none}
.arch .badge.seal{left:calc(100% - var(--u)*695)}
.seal svg{width:100%;height:100%;display:block}
.seal text{font:600 12.5px var(--body),system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;fill:var(--ink)}
.seal circle{fill:var(--cta)}
.tools{left:50%;top:calc(var(--u)*92);transform:translateX(-50%);display:flex;gap:6px;padding:6px;border-radius:99px;background:rgba(12,12,12,.78);white-space:nowrap;z-index:3}
.tools button,.tools label{border:0;border-radius:99px;padding:9px 14px;font:600 12px system-ui,sans-serif;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}
.tools label{background:#fff;color:#111}
.tools input{display:none}
@media (max-width:640px){
 .hero{--u:calc(100vw/560);height:max(100vh,calc(var(--u)*1100))}
 .links,.badge{display:none}
 nav,.copy{left:calc(var(--u)*34);right:calc(var(--u)*34);width:auto}
 .copy{bottom:calc(var(--u)*50)}
 .hero .ph{top:0;left:0;right:0;bottom:auto;width:auto;height:58%;border-radius:0}
 .hero .ph::after{background:linear-gradient(0deg,var(--bg),transparent 55%),linear-gradient(180deg,color-mix(in srgb,var(--bg) 65%,transparent),transparent 26%)}
}
@media (prefers-reduced-motion:no-preference){
 .ph img{animation:settle 2.6s cubic-bezier(.16,1,.3,1) both,breathe 9s ease-in-out 2.6s infinite alternate}
 h1 b{animation:up 1.2s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(.2s + var(--n)*.12s)}
 nav,.kicker,.sub,.acts,.badge{animation:soft 1.1s ease .5s both}
 .seal svg{animation:spin 24s linear infinite}
}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes settle{from{transform:scale(1.22)}to{transform:scale(1)}}
@keyframes breathe{to{transform:scale(1.07)}}
@keyframes up{from{transform:translateY(112%)}}
@keyframes soft{from{opacity:0;transform:translateY(14px)}}
</style>
</head>
<body>
<main class="hero" id="hero"></main>
<script>
// ===== CHANGE ONLY THIS BLOCK =====
const HERO = {
  brand: "Cinder",
  nav: ["Beans", "Subscriptions", "Roastery"],
  navButton: "Cart",
  kicker: "Fire-roasted every Thursday",
  headline: ["Roasted", "loud."],
  sub: "Small-batch beans roasted over open flame and packed the same day.",
  button: "Shop the beans",
  link: "How we roast",
  badge: ["First crack", "232°C"],            // two short phrases, or []
  detail: "figure",  // how the badge looks: seal | card | figure
  colors: { bg: "#17110D", ink: "#ECE3D3", cta: "#E4531B" },
  type: "loud",      // editorial | loud | coastal | modern
  layout: "melt",    // bleed | melt | arch
  effect: "embers",  // embers | water | steam | dust | petals | none
  photo: "",         // leave empty: the person adds it on the page
  tools: true
};
// ===== DO NOT CHANGE BELOW =====
const SOURCE = '<!doctype html>\n' + document.documentElement.outerHTML;
(() => {
  const H = HERO, hero = document.getElementById('hero'), root = document.documentElement;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rgb = h => { h = h.replace('#',''); if (h.length === 3) h = h.replace(/./g,'$&$&'); return [0,2,4].map(i => parseInt(h.substr(i,2),16)); };
  const hex = a => '#' + a.map(x => Math.round(Math.min(255,Math.max(0,x))).toString(16).padStart(2,'0')).join('');
  const lum = h => rgb(h).reduce((s,x,i) => { x /= 255; return s + [.2126,.7152,.0722][i]*(x <= .03928 ? x/12.92 : ((x+.055)/1.055)**2.4); }, 0);
  const ratio = (a,b) => (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);

  // ---------- type ----------
  const TYPES = {
    editorial: { head:"'Playfair Display'", body:'Mulish', hw:400, hs:'100%', em:'italic', tt:'none', fs:104, round:'99px', q:'Playfair+Display:ital,wght@0,400;1,400&family=Mulish:wght@400;600' },
    coastal:   { head:"'Cormorant Garamond'", body:'Poppins', hw:500, hs:'100%', em:'italic', tt:'none', fs:118, round:'99px', q:'Cormorant+Garamond:ital,wght@0,500;1,500&family=Poppins:wght@400;600' },
    loud:      { head:'Archivo', body:'Archivo', hw:900, hs:'125%', em:'normal', tt:'uppercase', fs:118, round:'3px', q:'Archivo:wdth,wght@100..125,400..900' },
    modern:    { head:"'Bricolage Grotesque'", body:"'Hanken Grotesk'", hw:700, hs:'100%', em:'normal', tt:'none', fs:106, round:'14px', q:'Bricolage+Grotesque:wght@700&family=Hanken+Grotesk:wght@400;600' }
  };
  const T = TYPES[H.type] || TYPES.editorial;
  document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${T.q}&display=swap">`);
  for (const k of ['head','body','hw','hs','em','tt','fs','round']) root.style.setProperty('--'+k, T[k]);

  // ---------- colour ----------
  let C = { ...H.colors };
  const paint = () => {
    if (ratio(C.bg,C.ink) < 6) C.ink = lum(C.bg) > .18 ? '#17130F' : '#F6F1EA';
    const on = ratio(C.cta,'#141210') > ratio(C.cta,'#ffffff') ? '#141210' : '#ffffff';
    const second = ratio(C.bg,C.cta) >= 3 && H.type === 'loud' ? C.cta : C.ink;
    for (const [k,v] of Object.entries({ bg:C.bg, ink:C.ink, cta:C.cta, on, second })) root.style.setProperty('--'+k, v);
  };
  paint();

  // the small signature piece: a turning seal, a glass card or a big figure
  const detail = () => {
    if (!H.badge || !H.badge.length) return '';
    const [a, b] = H.badge.map(esc);
    if (H.detail === 'seal') return `<div class="badge seal"><svg viewBox="0 0 200 200"><path id="ring" fill="none" d="M100 22a78 78 0 1 1-.1 0"/><text><textPath href="#ring" textLength="486">${a} · ${b} · ${a} · </textPath></text><circle cx="100" cy="100" r="9"/></svg></div>`;
    return `<div class="badge ${H.detail === 'figure' ? 'figure' : 'card'}${/\d/.test(b) ? '' : ' words'}"><small>${a}</small><b>${b}</b></div>`;
  };
  const layout = ['bleed','melt','arch'].includes(H.layout) ? H.layout : 'melt';
  hero.className = 'hero ' + layout;
  hero.innerHTML = `<div class="ph">${H.photo ? `<img alt="" src="${esc(H.photo)}">` : ''}</div>
    <canvas class="fx ${esc(H.effect)}"></canvas>
    <nav><span class="brand">${esc(H.brand)}</span><span class="links">${H.nav.map(n => `<span>${esc(n)}</span>`).join('')}</span><span class="pill">${esc(H.navButton)}</span></nav>
    <div class="copy"><p class="kicker">${esc(H.kicker)}</p>
      <h1>${H.headline.slice(0,2).map((l,i) => `<span><b style="--n:${i}">${esc(l)}</b></span>`).join('')}</h1>
      <p class="sub">${esc(H.sub)}</p><div class="acts"><button class="cta">${esc(H.button)} →</button><a class="link" href="#">${esc(H.link)}</a></div></div>
    ${detail()}
    ${H.tools ? `<div class="tools"><label>Add your photo<input type="file" accept="image/*"></label><button data-do="match">Match colours</button><button data-do="save">Save page</button></div>` : ''}`;

  // long headlines shrink instead of spilling
  const h1 = hero.querySelector('h1');
  const fit = () => { h1.style.fontSize = '';
    const room = hero.clientWidth > 640 ? Math.min(h1.clientWidth, hero.clientWidth * (layout === 'arch' ? .5 : .6)) : h1.clientWidth;
    const k = Math.max(...[...h1.querySelectorAll('b')].map(b => b.offsetWidth * 1.04 / room));
    if (k > 1) h1.style.fontSize = parseFloat(getComputedStyle(h1).fontSize) / k + 'px'; };
  fit(); document.fonts.ready.then(fit); document.fonts.addEventListener?.('loadingdone', fit); addEventListener('resize', fit);

  // ---------- photo, colour match, save ----------
  const box = hero.querySelector('.ph');
  const use = file => {
    if (!file || !file.type.startsWith('image/')) return;
    const read = new FileReader();
    read.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, 2000 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      H.photo = c.toDataURL('image/jpeg', .85);
      box.innerHTML = `<img alt="" src="${H.photo}">`;
    }; im.src = read.result; };
    read.readAsDataURL(file);
  };
  // background and text from the photo's deepest (or palest) tones; the button colour stays as designed
  const match = () => {
    const img = box.querySelector('img'); if (!img) return;
    const c = document.createElement('canvas'); c.width = c.height = 48;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 48, 48);
    const d = x.getImageData(0,0,48,48).data, px = [];
    for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i+1], d[i+2]]);
    const light = lum(C.bg) > .18, sum = p => p[0]+p[1]+p[2];
    const mean = a => [0,1,2].map(i => a.reduce((s,p) => s+p[i], 0) / a.length);
    const base = mean([...px].sort((a,b) => light ? sum(b)-sum(a) : sum(a)-sum(b)).slice(0, 400));
    C.bg = hex(light ? base.map(v => v*.35 + 255*.65) : base.map(v => v*.8));
    C.ink = light ? hex(base.map(v => v*.18)) : hex(base.map(v => v*.12 + 225));
    H.colors = { ...C }; paint();
  };
  const save = () => {
    // write the current photo and colours back into a copy of this file
    const out = SOURCE.replace(/(\/\/ ===== CHANGE ONLY THIS BLOCK =====\n)[\s\S]*?(\/\/ ===== DO NOT CHANGE BELOW =====)/,
      (m, top, end) => top + 'const HERO = ' + JSON.stringify({ ...H, colors: C, tools: false }, null, 2).replace(/</g, '\\u003c') + ';\n' + end);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out], { type: 'text/html' })); a.download = 'hero.html'; a.click();
  };
  const tools = hero.querySelector('.tools');
  if (tools) {
    tools.querySelector('input').onchange = e => use(e.target.files[0]);
    tools.onclick = e => ({ match, save })[e.target.dataset.do]?.();
    addEventListener('dragover', e => e.preventDefault());
    addEventListener('drop', e => { e.preventDefault(); use(e.dataTransfer.files[0]); });
  }

  // ---------- the moving layer ----------
  const cv = hero.querySelector('.fx'), x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = ['embers','water','steam','dust','petals'].includes(H.effect) ? H.effect : '';
  if (!fx) return;
  const rnd = (i,n) => Math.abs(Math.sin(i*127.1 + n*311.7) * 43758.5453) % 1;
  const COUNT = { embers: 80, steam: 16, dust: 60, petals: 18 }[fx];
  let W = 0, Hh = 0;
  const size = () => { W = fx === 'water' ? 240 : cv.clientWidth; Hh = fx === 'water' ? Math.round(240 * cv.clientHeight / cv.clientWidth) : cv.clientHeight; cv.width = W; cv.height = Hh; };
  size(); addEventListener('resize', () => { size(); if (still) draw(6000); });
  function draw(ms) {
    const t = ms / 1000;
    if (fx === 'water') {
      const im = x.createImageData(W, Hh), d = im.data;
      for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
        let a = i*.13, b = j*.13;
        a += Math.sin(b*.9 + t*.8)*1.1 + Math.sin(b*.35 - t*.3)*.9; b += Math.cos(a*.8 + t*.6)*1.1;
        const v = Math.pow(1 - Math.abs(Math.sin(a) + Math.sin(b))/2, 5), k = (j*W+i)*4;
        d[k] = d[k+1] = d[k+2] = 255; d[k+3] = v*235;
      }
      x.putImageData(im, 0, 0);
    } else {
      x.clearRect(0, 0, W, Hh);
      for (let n = 0; n < COUNT; n++) {
        const speed = .03 + rnd(n,2)*.07, fall = fx === 'petals' ? 1 : -1;
        const life = (rnd(n,3) + t*speed*(fx === 'dust' ? .35 : 1)) % 1;
        const px = (.35 + rnd(n,1)*.65)*W + Math.sin(t*(.4+rnd(n,4)) + n)*(fx === 'steam' ? 40 : 26);
        const py = fall > 0 ? life*(Hh+60) - 30 : (1-life)*(Hh+60) - 30, a = Math.sin(life*Math.PI), r = rnd(n,5);
        x.save(); x.translate(px, py);
        if (fx === 'embers') { x.shadowColor = C.cta; x.shadowBlur = 14; x.globalAlpha = a; x.fillStyle = r > .5 ? '#ffc16b' : C.cta; x.beginPath(); x.arc(0,0,1+r*2.6,0,7); x.fill(); }
        if (fx === 'dust') { x.globalAlpha = a*.55; x.fillStyle = '#fff6e2'; x.shadowColor = '#fff6e2'; x.shadowBlur = 8; x.beginPath(); x.arc(0,0,.8+r*2,0,7); x.fill(); }
        if (fx === 'steam') { const s = 40 + life*130, g = x.createRadialGradient(0,0,0,0,0,s); g.addColorStop(0,'rgba(255,255,255,.13)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(0,0,s,0,7); x.fill(); }
        if (fx === 'petals') { x.rotate(t*(.5+r) + n); x.scale(1, .35 + .65*Math.abs(Math.sin(t*1.3+n))); x.globalAlpha = a*.85; x.fillStyle = C.cta; x.beginPath(); x.ellipse(0,0,5+r*8,3+r*4,0,0,7); x.fill(); }
        x.restore();
      }
    }
  }
  if (still) { draw(6000); return; }
  let last = 0;
  requestAnimationFrame(function tick(ms) { if (ms - last > 30) { last = ms; draw(ms); } requestAnimationFrame(tick); });
})();
</script>
</body>
</html>
<!-- end of page
```
