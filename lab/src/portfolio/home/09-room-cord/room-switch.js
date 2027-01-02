// The room: the cutting mat on the wall with everything hung from it, a light switch and a desk.
// One scale for everything: 1 unit is about 6 cm.
// seek(t): 0 = lights on; 0..1 = lights go off; 1..2 = lights come back; -1 = aquarium close-up.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeCap } from './cap-model.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { water } from './tank.js';
import { aquascape } from './aquascape.js';
import { fauna } from './fauna.js';
import { bottle, sachets, remote, lockscreen } from './props.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { PROJECTS, GAMES, TOOLS, BEYOND, WALL } from './screens.js';
import { fuse } from './fuse.js';
import LAYOUT from './layout.js'; // moves and sizes saved from the editor (room.html?edit)

const W = 1006, H = 836, PI = Math.PI;
const HOME = 'room' in document.documentElement.dataset; // on jaysonalegarbes.com, where it is the home page
const LIVE = HOME || ['play', 'edit'].some(k => new URLSearchParams(location.search).has(k)); // lighter shadows while it's being played with or arranged
// phones and tablets draw the room once per frame, straight to the screen (no contact-shading pass). ?lite / ?full to compare
const LITE = !new URLSearchParams(location.search).has('full') && (new URLSearchParams(location.search).has('lite') || matchMedia('(pointer: coarse)').matches);
const PAPER = '#e1e8e8', INK = '#141918', GREEN = '#0fb12a', BROWN = '#716558', CREAM = '#e6d9b8';
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('missing ' + src)); i.src = src; });
const logo = await load('brand/logo.svg');
const titles = PROJECTS.map(p => p.title);
const heroes = await Promise.all(PROJECTS.map(p => load(`brand/${p.art}`)));
const photos = await Promise.all(BEYOND.map(b => load(`brand/${b.art}`)));
const wave = await load('brand/wave.png'), gameIcon = await load('brand/games/all.svg');
const toolShots = await Promise.all(TOOLS.map(([id]) => load(`brand/tools/${id}.jpg`)));
const me = await load('brand/point.png'), own = await load('brand/portfolio-desk.jpg');
// what I work with. Each: name, icon file (or two letters), tile colour, letter colour, true = the logo keeps its own colours.
// Where the icons come from: brand/icons/NOTICE.txt
const STACK = [['Figma', 'figma', '#1E1E1E', null, true], ['Claude', 'claude', '#D97757'], ['Photoshop', 'photoshop', '#001E36', null, true], ['Canva', 'canva', '#FFFFFF', null, true],
  ['Illustrator', 'Ai', '#330000', '#FF9A00'], ['ChatGPT', 'openai', '#10A37F'], ['VS Code', 'vscode', '#FFFFFF', null, true], ['GitHub', 'github', '#24292F'], ['CapCut', 'capcut', '#000000']];
const glyphs = await Promise.all(STACK.map(([, icon]) => (icon.length > 2 ? load(`brand/icons/${icon}.svg`) : null)));
await document.fonts.load('italic 700 80px Slip'); await document.fonts.load('800 40px Archivo');

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: LITE, powerPreference: 'high-performance' }); // on a computer the composer smooths the edges
renderer.setPixelRatio(window.devicePixelRatio || 1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = +THREE.REVISION > 181 ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; // newer three has one soft kind; naming it here keeps the materials from being prepared twice
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#060808');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const D = 34, SEEN = 18, CY = 5.6; // camera distance, height seen at the wall, camera height
const camera = new THREE.PerspectiveCamera(2 * Math.atan(SEEN / 2 / D) * 180 / PI, W / H, .1, 100);
function frame() { camera.position.set(0, CY, D); camera.lookAt(0, CY, 0); camera.setViewOffset(W, H, 0, CY / SEEN * H, W, H); }
frame();

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LITE ? 4 : 8; return t; };
function speckle(x, w, h, n, a) { for (let i = 0; i < n; i++) { x.fillStyle = rnd() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } }
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .4, ...o });
let root = scene; // where new things go while an item is being built
const items = {};
LAYOUT.beyond ||= { ...LAYOUT.projects }; // the photos hang where the project pile was
function item(id, anchor, plane, build) {
  const g = new THREE.Group(), inner = new THREE.Group(), a = new THREE.Vector3(...anchor);
  g.name = id; g.position.copy(a); inner.position.copy(a).negate(); g.add(inner); scene.add(g);
  items[id] = { g, a, plane };
  root = inner; build(); root = scene; place(id);
}
// Phones and upright tablets (any tall or narrow window) move some things further, on top of the saved layout; wide screens keep it as saved.
const PHONE = { remote: { x: 2.1, z: 2.4 } }; // in front of the tank (Jayson, 2026-12-31)
let handheld = false;
function place(id) {
  const { g, a } = items[id], o = LAYOUT[id] || {}, m = (handheld && PHONE[id]) || {};
  g.position.set(a.x + (o.x || 0) + (m.x || 0), a.y + (o.y || 0), a.z + (o.z || 0) + (m.z || 0)); g.scale.setScalar(o.s || 1);
  g.rotation.y = o.r || 0; g.children[0].children[0]?.userData.twist?.(o.r || 0); // twisted on the desk (only things that offer it)
}
// where a point built inside an item ends up after its move and resize
const moved = (id, p) => p.clone().sub(items[id].a).multiplyScalar(items[id].g.scale.x).add(items[id].g.position);
function add(m, x, y, z, p = root) { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
const group = (x, y, z, p = root) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (a, b, h, m, seg = 40, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, seg, 1, open), m);
const ball = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tube = (pts, r, m, p = root, seg = 40) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8), m), 0, 0, 0, p);
function rbox(w, h, d, r, m) { // rounded slab, facing +z
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 12 }); g.translate(0, 0, -d / 2);
  return new THREE.Mesh(g, m);
}
const rb = (w, h, d, r, m, seg = 4) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), m); // soft-edged box
const lathe = (pts, m, seg = 56) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
// grey noise used as a bump map: paper fibre, leather, plaster, cloth
function grain(rx, ry, soft = 1) {
  const cv = canvas(256, 256), x = cv.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { const v = rnd() > .5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${.12 + rnd() * .22})`; x.beginPath(); x.arc(rnd() * 256, rnd() * 256, rnd() * 1.6 * soft + .4, 0, 2 * PI); x.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
// cord: two strands twisted together
const twine = (() => {
  const cv = canvas(128, 64), x = cv.getContext('2d'); x.fillStyle = '#c9b892'; x.fillRect(0, 0, 128, 64);
  for (let i = -64; i < 192; i += 16) { x.strokeStyle = '#8f7c56'; x.lineWidth = 5; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 40, 64); x.stroke(); x.strokeStyle = '#e4d6b2'; x.lineWidth = 3; x.beginPath(); x.moveTo(i + 7, 0); x.lineTo(i + 47, 64); x.stroke(); }
  const t = tex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 1);
  return std('#ffffff', { map: t, bumpMap: t, bumpScale: 2, roughness: .95 });
})();
// a binder clip: folded steel body and two wire handles, gripping at (x, y)
function clip(g, x, y, z, w = .62) {
  const k = w / .62, c = group(x, y, z, g); c.scale.setScalar(k);
  const side = new THREE.Shape(); side.moveTo(-.15, .2); side.quadraticCurveTo(0, .27, .15, .2); side.lineTo(.035, -.2); side.lineTo(-.035, -.2); side.closePath();
  const geo = new THREE.ExtrudeGeometry(side, { depth: .6, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 10 });
  geo.translate(0, 0, -.3); add(new THREE.Mesh(geo, phys('#15191a', { roughness: .3, metalness: .6, clearcoat: .6 })), 0, 0, 0, c).rotation.y = PI / 2;
  for (const [dz, lift] of [[.12, .52], [-.1, .16]]) tube([V(-.2, .19, dz * .4), V(-.15, lift, dz), V(0, lift + .05, dz), V(.15, lift, dz), V(.2, .19, dz * .4)], .022, steel, c, 24);
}
const paperMats = [];
// torn paper with a little curl, so it reads as a thing and not a sticker
function paper(w, h, draw, { color = PAPER, jag = 6, curl = .09 } = {}) {
  const cv = canvas(w * 230, h * 230), x = cv.getContext('2d'), J = jag;
  const edge = (ax, ay, bx, by) => { const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 24)); for (let i = 0; i < n; i++) x.lineTo(lerp(ax, bx, i / n) + (rnd() - .5) * J, lerp(ay, by, i / n) + (rnd() - .5) * J); };
  x.beginPath(); edge(J, J, cv.width - J, J); edge(cv.width - J, J, cv.width - J, cv.height - J); edge(cv.width - J, cv.height - J, J, cv.height - J); edge(J, cv.height - J, J, J); x.closePath();
  x.fillStyle = color; x.fill(); x.save(); x.clip(); speckle(x, cv.width, cv.height, cv.width * cv.height / 140, .08); draw?.(x, cv.width, cv.height); x.restore();
  const map = tex(cv), geo = new THREE.PlaneGeometry(w, h, 24, 18), p = geo.attributes.position, side = rnd() > .5 ? 1 : -1;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2; p.setZ(i, curl * (Math.pow(Math.max(0, -v), 2) * Math.max(0, u * side) * 1.8 + u * u * .25)); }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map, bumpMap: grain(w / 1.4, h / 1.4, .7), bumpScale: .5, alphaTest: .5, roughness: .92, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map }); paperMats.push(mat);
  const m = new THREE.Mesh(geo, mat);
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5 });
  m.castShadow = m.receiveShadow = true; return m;
}
const slip = (w, h, s, size, color = PAPER, ink = INK, font = 'italic 700', fam = 'Slip') => paper(w, h, (x, cw, ch) => { x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${font} ${size}px ${fam}`; x.fillText(s, cw / 2, ch / 2 + size * .04); }, { color, curl: .04 });
const steel = std('#c3c9cc', { metalness: .9, roughness: .28 }), black = std('#15191a', { roughness: .45, metalness: .3 });
const wood = (() => {
  const cv = canvas(1024, 256), x = cv.getContext('2d'); x.fillStyle = '#6b4630'; x.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${rnd() > .5 ? '30,15,8' : '165,115,75'},.22)`; x.lineWidth = 1 + rnd() * 3; const y = rnd() * 256; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(340, y + rnd() * 16 - 8, 680, y + rnd() * 16 - 8, 1024, y); x.stroke(); }
  return std('#ffffff', { map: tex(cv), roughness: .55 });
})();

// ---- wall
{
  const cv = canvas(1024, 1024), x = cv.getContext('2d'); x.fillStyle = '#b3a294'; x.fillRect(0, 0, 1024, 1024); speckle(x, 1024, 1024, 45000, .035);
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 46), std('#ffffff', { map: tex(cv), bumpMap: grain(14, 11, 2), bumpScale: .55, roughness: .95 })), 0, 0, -.4); m.castShadow = false;
}
// ---- the mat on the wall, hung by two cords from a nail
const MX = 0, MY = 1.75, MW = 15, MH = 9.6;
item('mat', [MX, MY, -.27], 'wall', () => {
  const P = 120, cv = canvas(MW * P, MH * P), x = cv.getContext('2d'), m = 60;
  x.fillStyle = '#2b5a4a'; x.fillRect(0, 0, cv.width, cv.height); speckle(x, cv.width, cv.height, 34000, .06);
  for (let i = 0, u = m; u <= cv.width - m; u += 60, i++) { x.fillStyle = `rgba(225,232,232,${i % 2 ? .07 : .19})`; x.fillRect(u, m, 2, cv.height - 2 * m); }
  for (let i = 0, v = m; v <= cv.height - m; v += 60, i++) { x.fillStyle = `rgba(225,232,232,${i % 2 ? .07 : .19})`; x.fillRect(m, v, cv.width - 2 * m, 2); }
  for (let i = 0; i < 190; i++) { const sx = rnd() * cv.width, sy = rnd() * cv.height, a = rnd() * PI, l = 20 + rnd() * 130; x.strokeStyle = `rgba(230,245,235,${.03 + rnd() * .09})`; x.lineWidth = 1 + rnd(); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); x.stroke(); }
  x.strokeStyle = 'rgba(225,232,232,.45)'; x.lineWidth = 3; x.strokeRect(m, m, cv.width - 2 * m, cv.height - 2 * m);
  x.font = '700 24px Archivo'; x.fillStyle = 'rgba(225,232,232,.6)'; x.textAlign = 'center';
  for (let i = 0; i * 120 <= cv.width - 2 * m; i++) x.fillText(i, m + i * 120, cv.height - 22);
  const edge = std('#1d3b31');
  add(box(MW, MH, .2, [edge, edge, edge, edge, std('#ffffff', { map: tex(cv), bumpMap: grain(10, 7, .8), bumpScale: .45, roughness: .78 }), edge]), MX, MY, -.27);
  const top = MY + MH / 2;
  for (const s of [-1, 1]) { tube([V(MX + s * 5, top - .1, -.15), V(MX, top + .7, -.2)], .022, twine, root, 4); add(ball(.14, steel), MX + s * 5, top - .15, -.12); }
  add(ball(.13, steel), MX, top + .7, -.2);
});
function pin(x, y, color = GREEN, z = .3, p = root) {
  const plastic = phys(color, { roughness: .16, clearcoat: 1 });
  add(lathe([[0, -.09], [.13, -.09], [.14, -.06], [.07, -.035], [.062, .035], [.105, .065], [.11, .095], [.08, .12], [0, .128]], plastic, 32), x, y, z, p).rotation.x = PI / 2;
  add(cyl(.018, .018, .24, steel, 8), x, y, z - .2, p).rotation.x = PI / 2;
}

// ---- the suspect, in the middle
item('designer', [MX, 1.4, .1], 'wall', () => {
  const g = group(MX, 1.4, .1); g.scale.setScalar(1.58);
  add(paper(2.35, 3.05, (c, w, h) => {
    c.fillStyle = '#cdd6d4'; c.fillRect(30, 30, w - 60, h - 165);
    const k = (h - 185) / me.height; c.drawImage(me, (w - me.width * k) / 2, 46, me.width * k, me.height * k);
    c.fillStyle = INK; c.textAlign = 'center'; c.font = 'italic 700 62px Slip'; c.fillText('The designer', w / 2, h - 60);
  }, { color: '#eef1ee' }), 0, 0, 0, g);
  pin(0, 1.39, '#c8402f', .26, g);
});
// ---- beyond design: three photo prints under a binder clip (the projects live on the laptop)
item('beyond', [-5.05, 2.85, .02], 'wall', () => {
  const g = group(-5.05, 2.85, .02), last = BEYOND.length - 1; g.scale.setScalar(1.08);
  for (let i = last; i >= 0; i--) {
    const { title, focus: [fx, fy, k] } = BEYOND[i], im = photos[i];
    const card = paper(3.1, 2.8, (c, w, h) => {
      const bw = w - 64, bh = h - 160, sw = Math.min(im.width, im.height * bw / bh) * k, sh = sw * bh / bw;
      c.drawImage(im, (im.width - sw) * fx, (im.height - sh) * fy, sw, sh, 32, 32, bw, bh);
      c.fillStyle = INK; c.textAlign = 'center'; c.font = 'italic 700 74px Slip'; c.fillText(title, w / 2, h - 48);
    }, { color: '#f4f4ef', jag: 2, curl: i ? .015 : .05 });
    card.rotation.z = [.012, .085, -.08][i];
    add(card, (i % 2 ? 1 : -1) * i * .05, -i * .05, (last - i) * .06, g);
  }
  clip(g, 0, 1.4, .3);
  pin(-5.05, 4.9, '#c3c9cc', .26);
});
// ---- title
item('title', [MX, 5.55, .05], 'wall', () => {
  add(slip(7.2, 1.1, 'Still making things', 150), MX, 5.55, .05).rotation.z = .01; pin(MX - 3.35, 5.88, '#c8402f', .26); pin(MX + 3.35, 5.9, '#c8402f', .26);
});

// ---- cap: me beyond the work. Hung on a wooden peg by a twine loop.
item('cap', [5.15, 2.55, .12], 'wall', () => {
  const g = group(5.15, 2.55, .12); g.scale.setScalar(1.42);
  add(cyl(.09, .11, .8, wood, 20), 0, .12, .15, g).rotation.x = PI / 2;
  const spin = group(0, -.62, .62, g); spin.rotation.set(.12, 244 * PI / 180, 0, 'XYZ'); spin.scale.setScalar(.92);
  spin.add(makeCap());
  tube([V(-.1, .36, .68), V(-.24, .95, .45), V(0, 1.32, .2), V(.24, .95, .45), V(.1, .36, .68)], .036, twine, g);
  pin(0, 1.32, '#c8402f', .28, g);
});
// ---- sketchbook: process. Open, standing on a small wooden ledge.
item('sketchbook', [-5.05, -1.15, .02], 'wall', () => {
  const g = group(-5.05, -1.15, .02); g.scale.setScalar(1.38);
  add(rb(2.34, 1.9, .16, .07, phys('#6b5544', { roughness: .55, bumpMap: grain(5, 4, 1.8), bumpScale: 2.5, clearcoat: .15 })), 0, 0, 0, g);
  add(rb(.09, 1.93, .2, .03, std('#141918', { roughness: .6 })), .95, 0, .03, g);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) add(box(1.02, 1.66, .02, std('#d9d6c8')), s * .545, 0, .1 + k * .022, g);
    const page = paper(1.04, 1.66, (c, w, h) => {
      c.strokeStyle = 'rgba(20,25,24,.8)'; c.lineWidth = 3.5;
      if (s < 0) { c.strokeRect(24, 30, w - 48, 120); c.beginPath(); c.moveTo(24, 30); c.lineTo(w - 24, 150); c.moveTo(w - 24, 30); c.lineTo(24, 150); c.stroke(); for (let k = 0; k < 3; k++) c.strokeRect(24 + k * 68, 175, 54, 70); }
      else { c.strokeRect(24, 30, w - 48, 36); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(24, 100 + k * 26); c.lineTo(w - 30 - (k % 2) * 45, 100 + k * 26); c.stroke(); } c.strokeRect(24, 220, 90, 34); }
      c.fillStyle = GREEN; c.fillRect(24, h - 60, 60, 12);
      c.fillStyle = INK; c.textAlign = 'center'; c.font = 'italic 700 58px Slip'; if (s < 0) c.fillText('Plan', w / 2, h - 80);
      // second pass of pencil, hand notes and a page shadow at the spine
      c.strokeStyle = 'rgba(60,66,66,.35)'; c.lineWidth = 2;
      for (let k = 0; k < 90; k++) { const px = 24 + rnd() * (w - 60), py = 30 + rnd() * (h - 110); c.beginPath(); c.moveTo(px, py); c.lineTo(px + 4 + rnd() * 16, py + rnd() * 3 - 2); c.stroke(); }
      const gutter = c.createLinearGradient(s < 0 ? w : 0, 0, s < 0 ? w - 60 : 60, 0); gutter.addColorStop(0, 'rgba(0,0,0,.28)'); gutter.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gutter; c.fillRect(0, 0, w, h);
    }, { color: '#f6f4ea', jag: 2, curl: .03 });
    add(page, s * .54, 0, .17, g);
  }
  for (let k = 0; k < 10; k++) add(new THREE.Mesh(new THREE.TorusGeometry(.075, .018, 8, 20), steel), 0, .72 - k * .16, .2, g).rotation.x = PI / 2;
  // the ledge it stands on: a shelf with a lip and two brackets
  add(rb(2.8, .13, .68, .035, wood), 0, -1.015, .2, g);
  add(rb(2.8, .12, .07, .025, wood), 0, -.91, .5, g);
  const brace = new THREE.Shape(); brace.moveTo(0, 0); brace.lineTo(.52, 0); brace.quadraticCurveTo(.12, -.08, 0, -.46); brace.lineTo(0, 0);
  for (const sx of [-.9, .9]) add(new THREE.Mesh(new THREE.ExtrudeGeometry(brace, { depth: .09, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), wood), sx - .045, -1.08, -.13, g).rotation.y = -PI / 2;
});
// ---- sealed envelope: contact
item('envelope', [5.05, -1.1, .04], 'wall', () => {
  const g = group(5.05, -1.1, .04); g.rotation.z = -.07; g.scale.setScalar(1.48);
  const paperOf = (c, o) => std(c, { roughness: .92, bumpMap: grain(o, o, .7), bumpScale: .9 });
  add(rb(2.22, 1.47, .11, .02, paperOf(CREAM, 2)), 0, 0, 0, g);
  const flapShape = new THREE.Shape(); flapShape.moveTo(-1.1, .72); flapShape.lineTo(1.1, .72); flapShape.quadraticCurveTo(.15, -.16, 0, -.14); flapShape.quadraticCurveTo(-.15, -.16, -1.1, .72);
  add(new THREE.Mesh(new THREE.ExtrudeGeometry(flapShape, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, curveSegments: 16 }), paperOf('#ded0aa', 1.2)), 0, 0, .065, g);
  for (const s of [-1, 1]) tube([V(s * 1.08, -.7, .06), V(0, .02, .06)], .007, std('#b7a67e'), g, 4);
  const wax = phys('#0c7d1f', { roughness: .24, clearcoat: .8 });
  const seal = lathe([[0, 0], [.33, 0], [.34, .035], [.3, .085], [.23, .1], [.205, .07], [0, .07]], wax, 64);
  const sp = seal.geometry.attributes.position; // a poured edge is never a perfect circle
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), r = Math.hypot(x, z); if (r > .26) { const a = Math.atan2(z, x), k = 1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7) + .03 * Math.sin(a * 13); sp.setXYZ(i, x * k, sp.getY(i), z * k); } }
  seal.geometry.computeVertexNormals(); add(seal, 0, -.1, .09, g).rotation.x = PI / 2;
  const stamp = canvas(256, 256), st = stamp.getContext('2d'); const lw = 170, lh = lw * (logo.height / logo.width || 1); st.drawImage(logo, 128 - lw / 2, 128 - lh / 2, lw, lh); st.globalCompositeOperation = 'source-in'; st.fillStyle = '#3fbf55'; st.fillRect(0, 0, 256, 256);
  add(new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), phys('#ffffff', { map: tex(stamp), transparent: true, roughness: .3, clearcoat: .8, depthWrite: false })), 0, -.1, .166, g).castShadow = false;
  pin(5.1, -.25, GREEN, .3);
});
// ---- dimmer: drag the knob up to wake the light over the board
let knob, led;
item('switch', [9.15, .2, -.32], 'wall', () => {
  const g = group(9.15, .2, -.32); g.scale.setScalar(1.55);
  add(rb(.86, 1.8, .13, .06, phys('#eae5da', { roughness: .3, clearcoat: .4 })), 0, 0, 0, g);
  add(rb(.2, 1.3, .03, .012, std('#3b4240', { roughness: .5 })), 0, 0, .065, g);
  for (let i = 0; i < 5; i++) add(box(.1, .016, .01, std('#8d9491')), -.25, -.52 + i * .26, .07, g);
  knob = group(0, -.5, .14, g);
  add(rb(.52, .24, .17, .07, phys('#1b2224', { roughness: .28, clearcoat: .8 })), 0, 0, 0, knob);
  led = new THREE.MeshBasicMaterial({ color: GREEN, toneMapped: false });
  add(rb(.3, .05, .02, .008, led), 0, 0, .092, knob);
  for (const y of [-.78, .78]) { add(cyl(.045, .045, .02, steel), 0, y, .07, g).rotation.x = PI / 2; add(box(.07, .012, .006, black), 0, y, .083, g).rotation.z = .6; }
});

// ---- desk: deep enough to run out of the frame
const TY = -5.9;
{
  const cv = canvas(2048, 1024), x = cv.getContext('2d'); x.fillStyle = '#8a5232'; x.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1500; i++) { x.strokeStyle = `rgba(${rnd() > .55 ? '50,22,10' : '190,128,82'},${.08 + rnd() * .2})`; x.lineWidth = 1 + rnd() * 4; const y = rnd() * 1024, px = rnd() * 2048 - 500, len = 400 + rnd() * 1200; x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + len * .3, y + rnd() * 18 - 9, px + len * .7, y + rnd() * 18 - 9, px + len, y); x.stroke(); }
  speckle(x, 2048, 1024, 20000, .06);
  // plank seams, knots and pores
  for (let i = 0; i < 7; i++) { const y = 70 + i * 146; x.fillStyle = 'rgba(25,10,4,.55)'; x.fillRect(0, y, 2048, 3); x.fillStyle = 'rgba(255,200,150,.14)'; x.fillRect(0, y + 3, 2048, 2); const e = rnd() * 2048; x.fillStyle = 'rgba(25,10,4,.45)'; x.fillRect(e, y - 143, 3, 143); }
  for (let i = 0; i < 9; i++) { const kx = rnd() * 2048, ky = rnd() * 1024; for (let r = 22; r > 3; r -= 4) { x.strokeStyle = `rgba(45,20,8,${.12 + (22 - r) / 60})`; x.lineWidth = 2; x.beginPath(); x.ellipse(kx, ky, r * 2.2, r * .6, 0, 0, 2 * PI); x.stroke(); } }
  const map = tex(cv);
  const top = phys('#ffffff', { map, bumpMap: map, bumpScale: .7, roughness: .42, clearcoat: .25, clearcoatRoughness: .35 });
  add(box(44, .34, 17, top), 0, TY - .17, 8.1);
}

// ---- phone: my reels and the game room. Flat on the desk, its lock screen lit, a notification at a time.
let buzz, phone;
item('phone', [-6.0, TY, 5.4], 'desk', () => {
  const g = group(-6.0, TY, 5.4); g.rotation.y = -.16; g.scale.setScalar(1.05);
  const body = group(0, .09, 0, g), p = group(0, 0, 0, body); p.rotation.x = -PI / 2;
  add(rbox(1.35, 2.7, .11, .2, phys('#8d979b', { roughness: .22, metalness: 1 })), 0, 0, 0, p);
  add(rbox(1.3, 2.65, .13, .18, phys('#0d1214', { roughness: .08, clearcoat: 1 })), 0, 0, .005, p);
  for (const [sx, y, h] of [[-1, .75, .26], [-1, .4, .26], [1, .6, .44]]) add(rb(.05, h, .07, .022, steel), sx * .705, y, 0, p);
  const lock = lockscreen({ THREE, canvas, tex, wave, gameIcon, games: GAMES.length });
  phone = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.52), lock.material), 0, 0, .099, p); phone.castShadow = phone.receiveShadow = false;
  phone.userData.lock = lock; // play.js taps its notifications
  // two short buzzes as a notification lands, then a rest. Returns true on the frame one arrives.
  buzz = t => {
    const c = lock.at(t), on = c < .32 || (c > .48 && c < .8), k = on ? 1 : 0;
    body.position.x = k * Math.sin(t * 190) * .035; body.rotation.y = k * Math.sin(t * 157) * .025;
    return lock.draw(t);
  };
});

// ---- a glass bottle of water, and two coffee sticks beside it
item('mug', [-7.3, TY, 4.6], 'desk', () => bottle({ THREE, g: group(-7.3, TY, 4.6), add, group, canvas, tex, std, phys, steel, black, rnd }));
item('sachets', [-5.8, TY, 5.45], 'desk', () => sachets({ THREE, g: group(-5.8, TY, 5.45), add, canvas, tex, std, rnd }));
// ---- a puzzle cube
let cube;
item('cube', [-3.45, TY, 2.3], 'desk', () => {
  const g = group(-3.45, TY, 2.3); g.rotation.y = .5; g.scale.setScalar(1.05);
  const side = .42, core = group(0, side * 1.5, 0, g);
  const plastic = phys('#0d1112', { roughness: .32, clearcoat: .7 });
  // every face: my mark in the middle, eight of the tools around it (each face starts further along, so all of them show)
  const faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const print = (color, draw) => {
    const cv = canvas(256, 256), c = cv.getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, 256, 256); draw(c);
    return phys('#ffffff', { map: tex(cv), roughness: .24, clearcoat: 1 });
  };
  const white = img => { const cv = canvas(176, 176), c = cv.getContext('2d'); c.drawImage(img, 0, 0, 176, 176); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, 176, 176); return cv; };
  const tiles = STACK.map(([, icon, bg, fg, own], i) => print(bg, c => {
    if (own) { const img = glyphs[i], k = (icon === 'photoshop' ? 236 : 184) / Math.max(img.width, img.height); return c.drawImage(img, 128 - img.width * k / 2, 128 - img.height * k / 2, img.width * k, img.height * k); }
    if (glyphs[i]) return c.drawImage(white(glyphs[i]), 40, 40);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 138px Archivo'; c.fillText(icon, 128, 136);
  }));
  const mark = print('#e1e8e8', c => { const k = 190 / Math.max(logo.width, logo.height); c.drawImage(logo, 128 - logo.width * k / 2, 128 - logo.height * k / 2, logo.width * k, logo.height * k); });
  const plain = std('#20282a', { roughness: .4 }), dirs = faces.map(f => V(...f)), up = V(0, 1, 0);
  const order = [0, 1, 2, 3, null, 4, 5, 6, 7];
  const bits = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const c = group(x * side, y * side, z * side, core);
    add(rb(side - .012, side - .012, side - .012, .05, plastic), 0, 0, 0, c);
    faces.forEach(([nx, ny, nz], i) => {
      if (x * nx + y * ny + z * nz !== 1) return;
      const s2 = add(rb(nx ? .02 : side * .8, ny ? .02 : side * .8, nz ? .02 : side * .8, .009, plain, 2), nx * side / 2, ny * side / 2, nz * side / 2, c);
      s2.castShadow = false;
      // the printed square, upright on its face; each face starts from another tool
      const face = new THREE.Mesh(new THREE.PlaneGeometry(side * .79, side * .79)), q = new THREE.Matrix4().lookAt(dirs[i], V(0, 0, 0), ny ? V(0, 0, -ny) : up);
      face.quaternion.setFromRotationMatrix(q); face.position.set(nx, ny, nz).multiplyScalar(side / 2 + .0115); face.receiveShadow = true;
      const col = Math.round(V(x, y, z).applyQuaternion(face.quaternion.clone().invert()).x), row = 1 - Math.round(V(x, y, z).applyQuaternion(face.quaternion.clone().invert()).y);
      const spot = order[row * 3 + col + 1]; face.material = spot === null ? mark : tiles[(spot + i * 4) % tiles.length]; c.add(face);
    });
    fuse(c); bits.push(c);
  }
  cube = { core, bits, side };
});
// ---- the laptop: the portfolio, the live projects and my browser tools. screens.js puts the real pages on its glass.
let laptop;
item('laptop', [.28, TY, .75], 'desk', () => {
  const g = group(.28, TY, .75); g.rotation.y = .03; g.scale.setScalar(.93);
  const shell = phys('#7d8685', { roughness: .34, metalness: .85, clearcoat: .2 }), dark = std('#0e1314', { roughness: .55 }), W2 = 5.2, D2 = 3.3;
  add(rb(W2, .15, D2, .07, shell), 0, .1, D2 / 2, g);
  for (const sx of [-1, 1]) for (const z of [.3, D2 - .3]) add(cyl(.12, .12, .04, dark, 20), sx * (W2 / 2 - .35), .015, z, g);
  add(rb(W2 - .55, .012, 1.52, .005, dark), 0, .174, 1.06, g); // key well
  const key = std('#1b2224', { roughness: .5 }), rows = [[14, .2], [14, .27], [13, .27], [12, .27], [7, .27]];
  const keys = group(0, 0, 0, g);
  rows.forEach(([n, d], r) => {
    const z = [.43, .71, 1.02, 1.33, 1.64][r], span = W2 - .7, wide = r === 4 ? 3 : 0; let x = -span / 2;
    for (let i = 0; i < n; i++) { const w = wide ? (i === 3 ? span * .46 : span * .09) : span / n; add(rb(w - .045, .05, d - .03, .018, key, 2), x + w / 2, .19, z, keys).castShadow = false; x += w; }
  });
  fuse(keys);
  add(rb(1.75, .012, 1.08, .005, phys('#8a9392', { roughness: .24, metalness: .7 })), 0, .175, 2.55, g);
  add(cyl(.075, .075, W2 - 1.1, dark, 16), 0, .17, .04, g).rotation.z = PI / 2;
  const lid = group(0, .17, .02, g);
  add(rb(W2, 3.42, .1, .045, shell), 0, 1.72, -.03, lid);
  add(rb(W2 - .05, 3.36, .03, .012, phys('#07090a', { roughness: .12, clearcoat: 1 })), 0, 1.72, .025, lid);
  add(cyl(.022, .022, .01, phys('#16323f', { roughness: .1 }), 12), 0, 3.33, .043, lid).rotation.x = PI / 2;
  // what it shows from across the room: the same shelf the visitor finds when leaning in
  const cv = canvas(1440, 900), c = cv.getContext('2d'); c.fillStyle = WALL; c.fillRect(0, 0, 1440, 900); c.fillStyle = INK; c.fillRect(0, 0, 1440, 58);
  c.fillStyle = '#26302e'; c.beginPath(); c.roundRect(14, 10, 1412, 38, 19); c.fill(); c.font = '400 17px Archivo'; c.fillStyle = PAPER; c.fillText('jaysonalegarbes.com', 32, 35);
  c.fillStyle = INK; c.font = 'italic 700 34px Slip'; c.fillText('Personal Projects', 44, 118); c.fillText('Tools I made my own', 44, 688);
  heroes.concat(own).forEach((im, i) => { const x = 44 + (i % 4) * 343.5, y = 141 + Math.floor(i / 4) * 258; c.save(); c.beginPath(); c.roundRect(x, y, 321.5, 201, 10); c.clip(); c.drawImage(im, x, y, 321.5, 201); c.restore(); c.font = '700 17px Archivo'; c.fillText(titles[i] || 'My portfolio', x, y + 228); });
  toolShots.forEach((im, i) => c.drawImage(im, 44 + i * 195.7, 712, 177.7, 118));
  const face = new THREE.MeshBasicMaterial({ map: tex(cv), toneMapped: false });
  const screen = add(new THREE.Mesh(new THREE.PlaneGeometry(4.96, 3.1), face), 0, 1.76, .043, lid); screen.castShadow = screen.receiveShadow = false;
  // my mark on the lid, upright for whoever sits down to open it
  const cvm = canvas(256, 256), cm = cvm.getContext('2d'), mk = 220 / Math.max(logo.width, logo.height); cm.drawImage(logo, 128 - logo.width * mk / 2, 128 - logo.height * mk / 2, logo.width * mk, logo.height * mk);
  const mark = add(new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), phys('#ffffff', { map: tex(cvm), transparent: true, roughness: .25, metalness: .3, clearcoat: 1, depthWrite: false })), 0, 1.72, -.0815, lid); mark.rotation.set(PI, 0, 0); mark.castShadow = false;
  // 0 = closed, 1 = open and leaning back
  laptop = { screen, face, open: 0, fold(k) { this.open = k; lid.rotation.x = lerp(PI / 2, -.2, k); lid.position.y = lerp(.232, .17, smooth(0, .25, k)); keys.position.y = lerp(-.035, 0, smooth(0, .25, k)); screen.visible = keys.visible = k > .02; } };
  laptop.fold(1);
});
// at night the screen lights the keys and the desk in front of it
const screenLight = new THREE.RectAreaLight('#dff0ea', 0, 4.6, 2.9);
{ const at = laptop.screen.getWorldPosition(V(0, 0, 0)), way = laptop.screen.getWorldDirection(V(0, 0, 0)); screenLight.position.copy(at).addScaledVector(way, .05); screenLight.lookAt(at.add(way)); scene.add(screenLight); }
if (!LIVE) laptop.fold(0); // play.js measures it open, then closes it

// ---- the tool cup: pencils and the craft knife
item('tools', [1.8, TY, 4.6], 'desk', () => {
  const g = group(1.8, TY, 4.6); g.scale.setScalar(1.65);
  add(lathe([[0, 0], [.33, 0], [.35, .025], [.385, .79], [.375, .82], [.35, .82], [.335, .79], [.305, .08], [0, .07]], phys('#1b2224', { roughness: .22, clearcoat: 1, bumpMap: grain(3, 2, .6), bumpScale: .3 })), 0, 0, 0, g);
  const tip = std('#d9b382', { roughness: .8 }), lead = std('#2b2f30', { roughness: .35, metalness: .5 });
  [[GREEN, -.2, false], ['#c8402f', -.07, true], ['#e0b63c', .06, false]].forEach(([c, dx, eraser], i) => {
    const q = group(dx, .9, i * .07 - .12, g); q.rotation.set(0, i, -dx * 1.1);
    add(cyl(.047, .047, 1.34, phys(c, { roughness: .28, clearcoat: .8, flatShading: true }), 6), 0, 0, 0, q);
    if (eraser) { add(cyl(.05, .05, .12, steel, 16), 0, .73, 0, q); add(cyl(.046, .046, .1, std('#e58a86', { roughness: .9 }), 16), 0, .84, 0, q); }
    else { add(cyl(.013, .047, .17, tip, 6), 0, .755, 0, q); add(cyl(0, .013, .05, lead, 8), 0, .865, 0, q); }
  });
  // a sign pen with a stylus tip on its other end
  const pen = group(-.1, 1.0, .19, g); pen.rotation.set(.16, 0, .06);
  const barrel = phys('#e4e8ea', { metalness: .55, roughness: .22, clearcoat: 1 }), grip = std('#171c1e', { roughness: .65 });
  add(cyl(.062, .062, 1.3, barrel, 28), 0, 0, 0, pen);
  add(cyl(.066, .066, .12, steel, 28), 0, .46, 0, pen);
  add(cyl(.05, .062, .14, grip, 28), 0, .72, 0, pen);
  add(ball(.056, grip), 0, .815, 0, pen);
  add(rb(.028, .56, .022, .01, steel), 0, .36, .078, pen);
  add(rb(.028, .06, .05, .01, steel), 0, .62, .062, pen);
  const k = group(.16, .82, .08, g); k.rotation.z = -.2; k.scale.setScalar(.6);
  add(rb(.3, 1.6, .18, .07, phys('#20282a', { roughness: .3, clearcoat: .6 })), 0, 0, 0, k);
  for (let i = 0; i < 6; i++) add(box(.31, .045, .23, steel), 0, -.1 + i * .11, 0, k);
  add(cyl(.11, .16, .38, steel, 24), 0, 1.02, 0, k);
  const b = new THREE.Shape(); b.moveTo(-.1, 0); b.lineTo(.12, .72); b.lineTo(.12, .2); b.lineTo(.1, 0);
  add(new THREE.Mesh(new THREE.ExtrudeGeometry(b, { depth: .03, bevelEnabled: false }), std('#eef3f5', { metalness: 1, roughness: .15 })), 0, 1.2, -.015, k);
  add(cyl(.175, .175, .14, std(GREEN, { roughness: .4 }), 24), 0, -.86, 0, k);
});

// ---- fish
function addFish(tank) {
  const col = k => new THREE.Color(k), mix = (a, b, k) => col(a).lerp(col(b), clamp(k));
  const scales = canvas(256, 256), sc = scales.getContext('2d'); sc.fillStyle = '#777'; sc.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 18; row++) for (let i = 0; i < 17; i++) { sc.strokeStyle = '#d0d0d0'; sc.lineWidth = 2; sc.beginPath(); sc.arc(i * 16 + (row % 2) * 8, row * 15, 9, -1.3, 1.3); sc.stroke(); }
  const bump = new THREE.CanvasTexture(scales); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(3, 2);
  // a see-through fin: colour runs from the root to the tip, with rays
  function fin(pts, inner, outer, opacity = 1) {
    const sh = new THREE.Shape(); sh.moveTo(...pts[0]); sh.splineThru(pts.slice(1).map(p => new THREE.Vector2(...p)));
    const geo = new THREE.ShapeGeometry(sh, 32), p = geo.attributes.position, uv = geo.attributes.uv;
    const far = Math.max(...pts.map(([x, y]) => Math.hypot(x, y)));
    const cv = canvas(256, 256), c = cv.getContext('2d'), gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, inner); gr.addColorStop(1, outer); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    for (let a = 0; a < 2 * PI; a += .12) { c.strokeStyle = `rgba(255,255,255,${.1 + rnd() * .14})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128); c.stroke(); }
    for (let i = 0; i < p.count; i++) { uv.setXY(i, .5 + p.getX(i) / far / 2, .5 + p.getY(i) / far / 2); p.setZ(i, Math.sin(p.getY(i) * 26 + p.getX(i) * 9) * .11 * Math.hypot(p.getX(i), p.getY(i))); }
    geo.computeVertexNormals();
    const map = tex(cv);
    return new THREE.Mesh(geo, phys('#ffffff', { map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .12, roughness: .4, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }));
  }
  function body(len, high, wide, paint) {
    const geo = new THREE.SphereGeometry(1, 72, 48), p = geo.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), thin = x < 0 ? 1 - .74 * Math.pow(-x, 1.5) : 1 - .2 * x * x * x;
      p.setXYZ(i, x * len, y * high * thin, z * wide * thin);
      const t = paint(x, y);
      if (y < -.55) t.lerp(col('#ffffff'), (-y - .55) * .5); if (y > .6) t.multiplyScalar(1 - (y - .6) * .6);  // pale belly, darker back
      if (Math.abs(x - .5) < .035 && Math.abs(y) < .6) t.multiplyScalar(.72);                                   // gill
      c.push(t.r, t.g, t.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals();
    return new THREE.Mesh(geo, phys('#ffffff', { vertexColors: true, roughness: .26, clearcoat: 1, metalness: .15, iridescence: .45, bumpMap: bump, bumpScale: .7 }));
  }
  function fish(len, high, wide, paint, fins, iris = '#f3c64a') {
    const f = new THREE.Group(); add(body(len, high, wide, paint), 0, 0, 0, f);
    for (const [shape, x, y, a, b, o] of fins) { const m = fin(shape, a, b, o); m.position.set(x * len, y * high, 0); f.add(m); }
    const er = Math.min(.05, high * (high < len ? .2 : .13));
    for (const s of [-1, 1]) {
      const ex = len * .66, ey = high * .16, ez = s * wide * .7;
      add(ball(er, phys(iris, { roughness: .2 })), ex, ey, ez, f);
      add(ball(er * .62, phys('#07090a', { roughness: .03, clearcoat: 1 })), ex + er * .15, ey, ez + s * er * .6, f);
      add(ball(er * .16, new THREE.MeshBasicMaterial({ color: '#ffffff' })), ex + er * .4, ey + er * .35, ez + s * er * 1.15, f);
      const side = fin([[0, 0], [-.45 * len, .02], [-.7 * len, -.4 * high], [-.45 * len, -.65 * high], [-.08 * len, -.25 * high]], '#ffffff', fins[0][4], .7);
      side.position.set(len * .26, -high * .35, s * wide * .93); side.rotation.y = s * -.55; f.add(side);
    }
    return f;
  }
  const scale = (pts, x, y) => pts.map(([a, b]) => [a * x, b * y]);
  const veil = [[0, .12], [-.35, .5], [-.85, .85], [-1.05, .45], [-.8, 0], [-1.1, -.55], [-.8, -.9], [-.35, -.55], [0, -.12]];
  const fan = [[0, .08], [-.4, .55], [-.75, .7], [-.95, .25], [-.95, -.25], [-.75, -.7], [-.4, -.55], [0, -.08]];
  const fork = [[0, .1], [-.3, .3], [-.55, .42], [-.36, 0], [-.55, -.42], [-.3, -.3], [0, -.1]];
  const sail = [[.3, 0], [.05, .5], [-.45, .95], [-.3, .35], [-.32, 0]];
  const keel = sail.map(([a, b]) => [a, -b]);

  const betta = fish(.3, .14, .09, x => mix('#c4122f', '#14309e', smooth(-.35, .65, x)), [
    [scale(veil, .55, .5), -.9, 0, '#2438c8', '#e81a48'], [scale(sail, .42, .34), 0, .75, '#2b2fb8', '#f02a55'], [scale(keel, .48, .42), 0, -.7, '#2b2fb8', '#f02a55']], '#9fd0ff');
  const angel = () => fish(.26, .25, .05, x => (Math.abs(x - .62) < .08 || Math.abs(x - .08) < .12 || Math.abs(x + .58) < .1 ? col('#17181b') : mix('#f4f6ee', '#e9c86a', .25 + x * .4)), [
    [scale(fork, .5, .5), -.9, 0, '#dfe3da', '#ffffff'], [scale(sail, .62, .78), 0, .7, '#3a3a3c', '#f1ead0'], [scale(keel, .62, .85), 0, -.7, '#3a3a3c', '#f1ead0']], '#e0452a');
  // the three big ones; the schools are in fauna.js
  [[betta, -1.1, 2.0, .58, 1, .56], [angel(), .35, 1.55, .22, -1, .74], [angel(), 1.1, 1.72, 0, -1, .6]].forEach(([f, x, y, z, dir, s], i) => {
    f.scale.setScalar(s); f.rotation.set(0, (dir > 0 ? 0 : PI) - .25 * dir, 0); f.position.set(x, y, z); f.traverse(o => { o.raycast = () => {}; o.castShadow = false; }); tank.add(f); fishes.push([f, y, i]);
  });
}

// ---- aquarium
const AX = 6.4, AZ = 3.2, AK = 1.22, AW = 4.5, AH = 2.75, AD = 2, fishes = [];
let tank, life, ledBar, density;
item('aquarium', [AX, TY, AZ], 'desk', () => {
  const g = group(AX, TY, AZ); g.scale.setScalar(AK);
  add(rb(AW + .3, .15, AD + .3, .03, std('#c99a63', { map: wood.map, roughness: .5 })), 0, .075, 0, g); add(box(AW + .02, .05, AD + .02, black), 0, .175, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(.035, AH, .035, phys('#bfe6e2', { roughness: .1 })), sx * AW / 2, .2 + AH / 2, sz * AD / 2, g).castShadow = false;
  for (const sz of [-1, 1]) add(box(AW, .04, .04, phys('#bfe6e2')), 0, .2 + AH, sz * AD / 2, g);
  for (const sx of [-1, 1]) add(box(.04, .04, AD, phys('#bfe6e2')), sx * AW / 2, .2 + AH, 0, g);
  tank = water({ THREE, g, AW, AH, AD, rnd });
  const scape = aquascape({ g, AW, AH, AD, tank, std, phys, canvas, tex, grain });
  life = fauna({ g, AW, AD, scape }); ledBar = scape.led; density = scape.density;
  // a betta and a pair of angelfish
  addFish(g);
  // water (the surface, bubbles and light are in tank.js) and the glass
  const fill = new THREE.Mesh(new THREE.BoxGeometry(AW - .06, AH - .32, AD - .06), new THREE.MeshBasicMaterial({ color: '#2aa3b4', transparent: true, opacity: .02, depthWrite: false }));
  fill.position.y = .2 + (AH - .32) / 2; fill.renderOrder = 2; g.add(fill);
  const shine = canvas(256, 160), s = shine.getContext('2d'); s.fillStyle = 'rgba(255,255,255,.05)'; s.beginPath(); s.moveTo(30, 0); s.lineTo(80, 0); s.lineTo(20, 160); s.lineTo(0, 160); s.lineTo(0, 90); s.fill(); s.fillRect(214, 0, 8, 160);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(AW, AH), new THREE.MeshBasicMaterial({ map: tex(shine), transparent: true, depthWrite: false })); front.position.set(0, .2 + AH / 2, AD / 2 + .01); front.renderOrder = 4; g.add(front);
});
const tankLight = new THREE.PointLight('#bdf3ee', 8, 9, 1.6); scene.add(tankLight);
const placeTankLight = () => tankLight.position.copy(moved('aquarium', V(AX, TY + AH * AK + .15, AZ + .6)));
placeTankLight();
// ---- the tank light's remote
item('remote', [2.45, TY, 5.6], 'desk', () => remote({ THREE, g: group(2.45, TY, 5.6), add, rb, canvas, tex, std, phys }));

// ---- the long light over the board, and the room's lights
RectAreaLightUniformsLib.init();
const glow = new THREE.MeshBasicMaterial({ color: '#ffe6bd', toneMapped: false });
const BY = 7.95;
let wash;
item('lamp', [MX, BY, .2], 'wall', () => {
  const brass = phys('#b8893f', { metalness: 1, roughness: .24 }), shade = phys('#16261e', { metalness: .5, roughness: .32, clearcoat: .6 });
  for (const s of [-1, 1]) {
    add(cyl(.2, .2, .08, brass), MX + s * 2.6, BY + .04, -.34, root).rotation.x = PI / 2;
    add(cyl(.05, .05, .72, brass, 16), MX + s * 2.6, BY + .04, -.02, root).rotation.x = PI / 2;
  }
  add(rb(8.6, .24, .5, .11, shade), MX, BY + .06, .42);
  add(rb(8.64, .045, .52, .02, brass), MX, BY - .075, .42);
  for (const s of [-1, 1]) add(rb(.1, .3, .54, .04, brass), MX + s * 4.33, BY + .03, .42);
  // an opal tube under the housing, and the soft wash it throws on the wall
  add(new THREE.Mesh(new THREE.CapsuleGeometry(.15, 7.9, 8, 20), glow), MX, BY - .2, .55).rotation.z = PI / 2;
  root.children.at(-1).castShadow = false;
  const cv = canvas(512, 256), c = cv.getContext('2d'); c.save(); c.translate(256, 70); c.scale(1, .5);
  const r = c.createRadialGradient(0, 0, 20, 0, 0, 250); r.addColorStop(0, 'rgba(255,214,150,.9)'); r.addColorStop(.45, 'rgba(255,200,130,.32)'); r.addColorStop(1, 'rgba(255,200,130,0)');
  c.fillStyle = r; c.fillRect(-256, -256, 512, 512); c.restore();
  wash = new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 4.6), wash); halo.position.set(MX, BY - 1, -.06); halo.userData.decor = true; root.add(halo);
});
const bar = new THREE.RectAreaLight('#ffd9a0', 0, 8.2, .5);
bar.position.set(MX, BY - .28, .85); bar.lookAt(MX, 2.2, -.3); scene.add(bar);
const hemi = new THREE.HemisphereLight('#cdd3dc', '#6a3f24', 1); scene.add(hemi);
const spot = (color, pos, at, angle, pen, shadow) => { const l = new THREE.SpotLight(color, 1, 0, angle, pen, 0); l.position.set(...pos); l.target.position.set(...at); if (shadow) { l.castShadow = true; l.shadow.mapSize.setScalar(LITE ? 1024 : LIVE ? 2048 : 4096); l.shadow.bias = -.0002; l.shadow.normalBias = .02; l.shadow.radius = +THREE.REVISION > 181 ? 1.6 : 6; /* older soft shadows ignore it, newer ones don't */ } scene.add(l, l.target); return l; };
const fill2 = LITE ? {} : spot('#ffdcae', [MX - 1.5, 9, 10], [MX + .5, -1, 0], .62, .8, false);
// the sun comes in low from the right, striped by the blind
const stripes = canvas(1024, 1024), st = stripes.getContext('2d'); st.fillStyle = '#161616'; st.fillRect(0, 0, 1024, 1024);
st.filter = 'blur(7px)'; st.fillStyle = '#fff'; for (let y = -500; y < 1500; y += 124) { st.save(); st.translate(512, y); st.rotate(-.42); st.fillRect(-900, 0, 1800, 66); st.restore(); }
const sun = spot('#ffac5c', [24, 13, 17], [-.5, -2.6, 1.5], .46, .65, true); sun.map = new THREE.CanvasTexture(stripes);
const moon = spot('#7fa8f0', [15, 9, 9], [1, -2, 0], .72, .7, true);

let composer, ao, target = null;
if (!LITE) {
target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
composer = new EffectComposer(renderer, target);
composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
ao = new GTAOPass(scene, camera, W * renderer.getPixelRatio(), H * renderer.getPixelRatio());
ao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: .9, scale: 1.25, samples: LIVE ? 12 : 24 });
ao.updatePdMaterial({ radius: 6, rings: 2, samples: LIVE ? 8 : 16 });
ao.blendIntensity = .95;
// glass, water, steam and other see-through things must not cast it
const seeThrough = []; // both spellings: the workshop runs three 0.170, the site 0.187
ao.overrideVisibility = ao._overrideVisibility = () => scene.traverse(o => { if (o.visible && (o.isSprite || o.isLine || o.isPoints || o.isBoxHelper || (o.isMesh && o.material.transparent))) { o.visible = false; seeThrough.push(o); } });
ao.restoreVisibility = ao._restoreVisibility = () => { for (const o of seeThrough) o.visible = true; seeThrough.length = 0; };
composer.addPass(ao); composer.addPass(new OutputPass());
}
const draw = () => (composer ? composer.render() : renderer.render(scene, camera));

// Desktop framing: the whole set fits. A tall phone window would make that tiny, so there it fills the height
// and you swipe sideways: view.pan = how far the camera may slide, left and right.
const view = { w: W, h: H, seen: SEEN, cy: 0, pan: null };
function resize(w, h) {
  handheld = w < 760 || h > w; for (const id in PHONE) place(id);
  view.w = w; view.h = h; view.seen = Math.max(18.4, w < 760 ? Math.min(21, 20.6 / (w / h)) : 22.8 / (w / h)); view.cy = -.85;
  const half = view.seen * w / h / 2; view.pan = half < 10 ? [-11 + half, 11.4 - half] : null;
  renderer.setSize(w, h, false);
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  camera.fov = 2 * Math.atan(view.seen / 2 / D) * 180 / PI; camera.aspect = w / h; camera.updateProjectionMatrix();
}
const dimmer = level => { knob.position.y = lerp(-.5, .5, level); led.color.set(GREEN).multiplyScalar(.45 + .55 * level); };

window.END = 2;
window.seek = (t, clock) => {
  const close = t < 0; if (close) t = 0;
  const off = smooth(.2, .35, t) * (1 - smooth(1, 1.15, t));
  light(off); dimmer(1 - off);
  buzz(clock ?? t);
  tank.update(1 / 30, off);
  life.update(1 / 30);
  for (const [f, y, i] of fishes) f.position.y = y + Math.sin(t * 2 + i * 2) * .05;
  if (close) { const at = moved('aquarium', V(AX, TY + 2, AZ)); camera.clearViewOffset(); camera.position.set(at.x + .2, at.y + 2, at.z + 13); camera.lookAt(at); } else frame();
  draw();
};
// Shadows are redrawn only when something that casts one moved (play.js says when), and never for a light that is out.
const shades = { on: -1, stale: true, redraw() { sun.shadow.needsUpdate = this.on > .004; moon.shadow.needsUpdate = this.on < .996; this.stale = false; } };
if (LIVE) { sun.shadow.autoUpdate = moon.shadow.autoUpdate = false; shades.on = 0; shades.redraw(); shades.on = -1; }
// how dark the room is: 0 = golden hour with the wall light on, 1 = night, light off
function light(off) {
  const on = 1 - off;
  sun.intensity = 4.8 * on; fill2.intensity = .25 * on; hemi.intensity = lerp(.14, .38, on); scene.environmentIntensity = lerp(.035, .12, on);
  moon.intensity = lerp(1.8, 0, on);
  if (LIVE) { if (on !== shades.on) shades.stale = true; shades.on = on; }
  bar.intensity = 9 * on; wash.opacity = .5 * on;
  tankLight.intensity = lerp(20, 13, on) * tank.led.level; tankLight.color.copy(tank.led.color); ledBar.material.color.copy(tank.led.bar);
  laptop.face.color.setScalar(lerp(.32, .86, on) * smooth(.15, .7, laptop.open)); screenLight.intensity = lerp(1.1, 0, on) * smooth(.3, 1, laptop.open);
  items.mug.g.children[0].children[0].userData.api.light(lerp(.3, 1, on));
  items.remote.g.children[0].children[0].userData.shade(off);
  glow.color.set('#ffe9c4').multiplyScalar(lerp(.2, 1.5, on));
  for (const m of paperMats) m.emissiveIntensity = lerp(.035, .07, on);
}
// First visit: the graphics card has to prepare every material (10 s and more on Windows). Asked for all at once it
// works on them side by side, and the page stays awake meanwhile.
light(1); renderer.debug.checkShaderErrors = !HOME;
renderer.setRenderTarget(target); await renderer.compileAsync(scene, camera); renderer.setRenderTarget(null);
seek(0); if (!HOME) document.title = 'ready';

if (HOME || new URLSearchParams(location.search).has('play'))
  (await import('./play.js')).play({ THREE, renderer, draw, scene, camera, items, light, dimmer, resize, view, D, CY, buzz, fishes, tank, life, cube, laptop, phone, STACK, placeTankLight, paper, canvas, tex, heroes, photos: BEYOND.length, rnd, V, LITE, shades, density, ao });

if (new URLSearchParams(location.search).has('edit'))
  (await import('./editor.js')).edit({ THREE, renderer, draw, scene, camera, items, LAYOUT, place, seek, buzz, redraw: placeTankLight });
