// Play mode (room.html?play): every element in the room answers a click or a drag.
// Seven of them are exhibits: the camera glides over and a card opens (ui.js), or a real page on the laptop
// and the phone (screens.js).
// Everything moves on one fixed clock, so the same taps replay the same way when the reel is recorded:
//   sim.tap('envelope'); sim.step(1 / 60);
import { EXHIBITS, sounds, cameraRig, cards, chrome } from './ui.js';
import { screens } from './screens.js';

export function play({ THREE, renderer, draw, scene, camera, items, light, dimmer, resize, view: frameSize, D, CY, buzz, fishes, tank, life, cube, laptop, phone, STACK, placeTankLight, paper, canvas, tex, heroes, photos, rnd, V, LITE, shades, density, ao }) {
  const PI = Math.PI, INK = '#141918', GREEN = '#0fb12a', PAPER = '#e1e8e8', CREAM = '#e6d9b8';
  const view = renderer.domElement;
  const clamp = x => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  const toward = (now, goal, dt, speed) => now + (goal - now) * (1 - Math.exp(-speed * dt));
  const inner = id => items[id].g.children[0];
  const state = { photo: 0, page: 0 }, LAST = photos - 1;
  const body = id => inner(id).children[0];
  const updates = [], taps = {};
  let clock = 0;
  const sfx = sounds(), X = id => items[id].g.position.x; // each sound comes from where its object stands
  // sharpness steps [pixel ratio, contact shading]: a slow graphics card moves down until the room runs smoothly
  const GRADES = LITE ? [[1.5, 0], [1.25, 0], [1, 0], [.8, 0]] : [[1.25, 1], [1, 1], [1, 0], [.8, 0]];
  let grade = 0;
  const fit = () => { const [ratio, shading] = GRADES[grade]; if (ao) ao.enabled = !!shading; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ratio)); resize(innerWidth, innerHeight); };
  let stirred = 3; // seconds during which something may still be moving, so its shadow follows it every frame
  const stir = (s = 6) => { stirred = Math.max(stirred, s); };
  const rig = cameraRig({ THREE, camera, items, laptop, view: frameSize, D, CY }); // measured before anything moves
  laptop.fold(0);

  // move meshes under a new pivot without moving them on screen
  function hinge(parent, meshes, point) {
    const p = new THREE.Group(); p.position.copy(point); parent.add(p); parent.updateWorldMatrix(true, true);
    meshes.forEach(m => p.attach(m)); return p;
  }
  // a damped swing
  const spring = (k = 40, c = 2.2) => ({ x: 0, v: 0, step(dt) { this.v += (-k * this.x - c * this.v) * dt; this.x += this.v * dt; return this.x; } });
  const label = (w, h, text, size, o = {}) => paper(w, h, (c, cw, ch) => {
    c.fillStyle = o.ink || INK; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lines = [].concat(text);
    lines.forEach((l, i) => { c.font = `${i && o.small ? '700 ' + o.small + 'px Archivo' : 'italic 700 ' + size + 'px Slip'}`; c.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * size * (o.gap || 1.15)); });
  }, { color: o.color || PAPER, curl: .02 });

  // ---- the dimmer: the room starts dark; dragging the knob up wakes the wall light and the golden hour
  let bright = 0, level = 0, opened = false, clicked = false, ui;
  function setLight(v) {
    const was = bright; bright = clamp(v);
    if ((was < .5) !== (bright < .5)) sfx.play('lamp', { v: .7, x: X('switch'), rate: bright > .5 ? 1.05 : .9 });
    ui.light(bright > .5);
    if (bright > .5 && !opened) { opened = true; ui.hint.style.opacity = 0; }
  }
  taps.switch = taps.lamp = () => setLight(bright > .5 ? 0 : 1);
  updates.push(dt => { level = toward(level, bright, dt, 8); light(1 - level); dimmer(level); });

  // ---- title and designer card: flip over
  function flipper(mesh, back, axis, lift) {
    back.position.z = -.035; back.rotation[axis] = PI; mesh.add(back);
    const z0 = mesh.position.z; let side = 0, k = 0;
    updates.push(dt => { k = clamp(k + (side ? dt : -dt) * 1.7); const e = ease(k); mesh.rotation[axis] = e * PI; mesh.position.z = z0 + Math.sin(e * PI) * lift + e * .03; });
    return to => { const next = to === undefined ? side ^ 1 : to; if (next !== side) sfx.play('paper', { v: .4, rate: 1.1 }); side = next; };
  }
  taps.title = flipper(inner('title').children[0], label(7.2, 1.1, 'I do.', 150), 'x', 1);
  taps.designer = flipper(body('designer').children[0], label(2.35, 3.05, ['Jayson', 'UI/UX + graphic', 'designer, PH.', 'I design.', 'Claude Code', 'builds.'], 88, { small: 48, gap: .92, color: '#eef1ee' }), 'y', 1.6);

  // ---- beyond design: a photo flips up over the clip and stays there; after the last one they all come back down
  { const prints = body('beyond').children.slice(0, photos).reverse(), home = prints.map(c => c.position.clone()), TOP = 1.4; // first photo first
    prints.forEach(c => { const back = paper(3.1, 2.8, (c, w, h) => { c.strokeStyle = 'rgba(20,25,24,.28)'; c.lineWidth = 4; c.strokeRect(36, 36, w - 72, h - 72); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 70px Slip'; c.fillText('Beyond design', w / 2, h / 2); c.fillStyle = GREEN; c.fillRect(w / 2 - 40, h / 2 + 62, 80, 14); }, { color: '#fffaf0', jag: 2, curl: 0 }); back.position.z = -.012; back.rotation.set(0, PI, PI); c.add(back); /* reads upright once flipped up */ }); // a plain back, not a mirrored photo
    const at = prints.map(() => 0); let up = 0; // how many are flipped up
    taps.beyond = () => { up = up === LAST ? 0 : up + 1; state.photo = up; sfx.play('page', { v: .5, x: X('beyond') }); if (!up) sfx.play('page', { v: .4, x: X('beyond'), at: .2, rate: .9 }); };
    updates.push(dt => prints.forEach((c, i) => {
      // they come down in the order they lie: the front one leads, the next follows
      const goal = i < up ? 1 : 0, wait = !goal && i < LAST && at[i + 1] > .72;
      if (!wait) at[i] = clamp(at[i] + (goal ? dt : -dt) * 1.35);
      const k = ease(at[i]), a = k * (2.97 - i * .09) + Math.sin(k * PI) * .06; // leans back on the wall, the later one in front
      c.rotation.x = -a; c.position.y = home[i].y + TOP * (1 - Math.cos(a)); c.position.z = home[i].z + k * i * .12 + TOP * Math.sin(a);
    })); }

  // ---- cap: a push, and it swings from its pin until it hangs still
  { const g = body('cap'), [, spin, loop] = g.children, hang = hinge(g, [spin, loop], V(0, 1.32, .2)), nod = hinge(hang, [spin], V(0, -.96, .48)), sway = spring(17, .85), lag = spring(75, 5);
    taps.cap = hit => { const side = hit && g.worldToLocal(hit.point.clone()).x < 0 ? 1 : -1; sway.v = Math.max(-1.5, Math.min(1.5, sway.v + side * 1.15)); sfx.play('glide', { v: .14, x: X('cap'), rate: 1.3 }); }; // away from the finger
    updates.push(dt => { const was = sway.v; hang.rotation.z = sway.step(dt); lag.v -= (sway.v - was) * .45; nod.rotation.z = lag.step(dt); }); } // the cap trails its loop a little

  // ---- sketchbook: turn the page, plan -> design -> tweak
  { const g = body('sketchbook'), [left, right] = g.children.filter(m => m.geometry?.type === 'PlaneGeometry');
    function page(drawOn) {
      const cv = canvas(239, 382), c = cv.getContext('2d'); c.fillStyle = '#f6f4ea'; c.fillRect(0, 0, 239, 382); drawOn(c);
      return tex(cv);
    }
    const text = (c, s, y, size = 26) => { c.fillStyle = INK; c.font = `italic 700 ${size}px Slip`; c.textAlign = 'center'; c.fillText(s, 120, y); };
    const shot = (c, i, y) => c.drawImage(heroes[i], 18, y, 203, 127);
    const spreads = [
      [left.material.map, right.material.map],
      [page(c => { text(c, 'Design', 52); shot(c, 0, 80); [INK, GREEN, CREAM, '#716558'].forEach((k, i) => { c.fillStyle = k; c.fillRect(22 + i * 50, 240, 42, 42); }); text(c, 'Aa', 340, 46); }),
       page(c => { shot(c, 1, 40); shot(c, 3, 190); text(c, 'in Figma', 354); })],
      [page(c => { text(c, 'Tweak', 52); c.fillStyle = INK; c.fillRect(18, 80, 203, 270); c.textAlign = 'left'; c.font = '700 14px Archivo';
         [['Spacing', .62], ['Type size', .4], ['Speed', .75], ['Easing', .3], ['Glow', .55]].forEach(([l, v], i) => { const y = 112 + i * 50; c.fillStyle = PAPER; c.fillText(l, 32, y); c.fillStyle = '#3c4745'; c.fillRect(32, y + 12, 175, 5); c.fillStyle = GREEN; c.fillRect(32, y + 12, 175 * v, 5); c.beginPath(); c.arc(32 + 175 * v, y + 14, 8, 0, 2 * PI); c.fill(); }); }),
       page(c => { shot(c, 2, 40); shot(c, 5, 190); text(c, 'until it’s right.', 354, 28); })],
    ];
    const show = (m, map) => { m.material.map = m.material.emissiveMap = map; };
    const leafGroup = new THREE.Group(); leafGroup.position.set(0, 0, .235); leafGroup.visible = false; g.add(leafGroup);
    const faces = [0, PI].map(r => {
      const geo = new THREE.PlaneGeometry(1.04, 1.66); geo.rotateY(r); geo.translate(.54, 0, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: .9, emissive: 0xffffff, emissiveIntensity: .06 })); m.castShadow = true; leafGroup.add(m); return m;
    });
    let at = 0, k = 1;
    taps.sketchbook = () => {
      if (k < 1) return;
      const next = (at + 1) % spreads.length;
      show(faces[0], spreads[at][1]); show(faces[1], spreads[next][0]); show(right, spreads[next][1]);
      at = next; state.page = next; k = 0; leafGroup.visible = true; leafGroup.rotation.y = 0; sfx.play('page', { v: .5, x: X('sketchbook') });
    };
    updates.push(dt => {
      if (!leafGroup.visible) return;
      k = Math.min(1, k + dt * 1.5); leafGroup.rotation.y = -ease(k) * PI;
      if (k === 1) { show(left, spreads[at][0]); leafGroup.visible = false; }
    }); }

  // ---- envelope: opens, and the letter comes out
  { const g = body('envelope'), [, flap, , , seal, stamp] = g.children, pins = inner('envelope').children.slice(1);
    const flapPivot = hinge(g, [flap, seal, stamp], V(0, .73, .07));
    const letter = label(1.95, 1.35, ["Let's work together", 'jaysonalegarbes.com'], 44, { small: 32, gap: 1.6, color: '#f6f4ea' }); letter.position.set(0, 0, .02); letter.visible = false; g.add(letter);
    const pinHome = pins.map(p => p.position.clone());
    let open = 0, k = 0;
    taps.envelope = to => { open = typeof to === 'number' ? to : open ^ 1; sfx.play('paper', { v: .45, x: X('envelope'), rate: open ? 1 : 1.12 }); if (open) sfx.play('page', { v: .35, x: X('envelope'), at: .42 }); };
    updates.push(dt => {
      k = clamp(k + (open ? dt : -dt) * 1.25);
      const a = ease(clamp(k * 2)), b = ease(clamp(k * 2 - 1));
      flapPivot.rotation.x = -a * PI * .93;
      letter.visible = k > .45; letter.position.set(-b * .45, b * 1.05, .03 + b * 1.5); letter.scale.setScalar(1 + b * .15);
      pins.forEach((p, i) => { p.position.copy(pinHome[i]); p.position.x += a * .9; p.position.z += a * .25; p.visible = k < .2; });
    }); }

  // ---- the bottle: a drink at a time, then it's filled again
  { const { all, level } = body('mug').userData.api; let sips = 0, k = 1, left = 1;
    taps.mug = () => { if (k < 1) return; k = 0; const x = X('mug'); sfx.play('glide', { v: .18, x, rate: 1.2 }); for (let i = 0; i < 3; i++) sfx.play('bubble', { v: .3, x, at: .55 + i * .2, rate: .62 + i * .05 }); sfx.play('tick', { v: .5, x, at: 1.62, rate: .7 }); };
    updates.push(dt => {
      if (k < 1) { const was = k; k = Math.min(1, k + dt / 1.7); if (was < .5 && k >= .5) sips = (sips + 1) % 4; }
      const up = Math.sin(clamp(k) * PI);
      all.position.y = up * 1.1; all.rotation.z = -up * .5; left = toward(left, 1 - sips * .2, dt, 4); level(left, clock);
    }); }

  // ---- coffee sticks: a flick, and they settle
  { const sticks = body('sachets').userData.sticks, hop = sticks.map(() => spring(70, 7)), turn = sticks.map(s => s.rotation.y);
    taps.sachets = () => { hop.forEach((h, i) => (h.v += 2.4 + i)); sfx.play('page', { v: .4, x: X('sachets'), rate: 1.25 }); };
    updates.push(dt => sticks.forEach((s, i) => { const h = hop[i].step(dt); s.position.y = Math.max(0, h); s.rotation.y = turn[i] + h * (i ? .5 : -.4); })); }

  // ---- laptop: closed on the desk; it opens as you lean in, and closes behind you
  { let goal = 0, k = 0, wait = 0;
    taps.laptop = to => { if (goal === to) return; goal = to; wait = to ? .12 : .3; const x = X('laptop'); sfx.play('glide', { v: .22, x, at: wait, rate: to ? 1.1 : .9 }); sfx.play('tick', { v: to ? .35 : .6, x, at: to ? wait : wait + .68, rate: to ? .8 : .55 }); };
    updates.push(dt => { if ((wait -= dt) > 0 || k === goal) return; k = clamp(k + (goal ? dt : -dt) / .8); laptop.fold(ease(k)); }); }

  // ---- phone: picked up it faces you and tilts with the pointer; on the desk its notifications keep landing
  { const g = body('phone'), [lay] = g.children, turn0 = g.rotation.y, z0 = g.scale.x, lock = phone.userData.lock;
    let awake = 0, k = 0, pings = 0;
    taps.phone = to => { awake = typeof to === 'number' ? to : awake ^ 1; };
    updates.push(dt => {
      k = clamp(k + (awake ? dt : -dt) * 1.8); const e = ease(k), [mx, my] = rig.tilt;
      if (k > .05) { lay.position.x = 0; lay.rotation.y = 0; lock.full(); }
      else if (buzz(clock) && !rig.focus) sfx.play('ping', { v: pings++ < 3 ? .16 : .06, x: X('phone') }); // heard, then only just
      lay.rotation.x = e * (PI / 2 - .3 + my * .1); g.rotation.y = lerp(turn0, mx * .2, e); lay.position.y = .09 + e * 1.9; g.scale.setScalar(z0 * (1 + e * .5));
    }); }

  // ---- puzzle cube: every click turns a few layers
  { const { core, bits, side } = cube, pivot = new THREE.Group(), queue = [], done = []; core.add(pivot);
    let turn = null;
    taps.cube = () => { if (queue.length > 3 || queue[0]?.fast) return; for (let i = 0; i < 3; i++) { const m = { axis: 'xyz'[Math.floor(rnd() * 3)], layer: Math.floor(rnd() * 3) - 1, dir: rnd() > .5 ? 1 : -1 }; queue.push(m); done.push(m); } };
    // walking away solves it again, so every tool is readable the next time
    cube.solve = () => { while (done.length) { const m = done.pop(); queue.push({ ...m, dir: -m.dir, fast: true }); } };
    updates.push(dt => {
      if (!turn && queue.length) {
        turn = { ...queue.shift(), k: 0 };
        turn.bits = bits.filter(b => Math.round(b.position[turn.axis] / side) === turn.layer);
        pivot.rotation.set(0, 0, 0); pivot.updateMatrixWorld(); turn.bits.forEach(b => pivot.attach(b)); sfx.play('tick', { v: turn.fast ? .16 : .42, x: X('cube') });
      }
      if (!turn) return;
      turn.k = Math.min(1, turn.k + dt * (turn.fast ? 14 : 4.5)); pivot.rotation[turn.axis] = turn.dir * PI / 2 * ease(turn.k);
      if (turn.k < 1) return;
      pivot.updateMatrixWorld();
      turn.bits.forEach(b => { core.attach(b); b.position.set(...['x', 'y', 'z'].map(a => Math.round(b.position[a] / side) * side)); });
      turn = null;
    }); }

  // ---- pencil cup: a shake, and everything hops
  { const g = body('tools'), sticks = g.children.slice(1), home = sticks.map(s => s.position.clone()), hop = sticks.map(() => spring(60, 5));
    taps.tools = () => { hop.forEach((h, i) => { h.v += 3 + i * .6; sfx.play('tick', { v: .4, x: X('tools'), at: i * .06, rate: 1.25 + i * .12 }); sfx.play('tick', { v: .28, x: X('tools'), at: .3 + i * .05, rate: .9 + i * .1 }); }); };
    updates.push(dt => sticks.forEach((s, i) => { s.position.y = home[i].y + Math.max(0, hop[i].step(dt)); }));
  }

  // ---- aquarium: the fish swim, and come to eat
  { const bowl = fishes[0][0].parent, food = [];
    const flake = new THREE.MeshStandardMaterial({ color: '#e8a13a', roughness: .8, emissive: '#7a4a10' }), crumb = new THREE.BoxGeometry(.05, .02, .05);
    const swim = fishes.map(([f], i) => ({ f, home: f.position.clone(), dir: Math.cos(f.rotation.y) > 0 ? 1 : -1, speed: [.13, .1, .11][i], yaw: f.rotation.y, phase: i * 1.7 }));
    taps.aquarium = hit => {
      const at = hit ? bowl.worldToLocal(hit.point.clone()) : V(0, 2.5, .4), x = Math.max(-1.9, Math.min(1.9, at.x));
      tank.ripple(x, .1, 1.6); for (let i = 0; i < 3; i++) sfx.play('bubble', { v: .32 - i * .07, x: X('aquarium'), at: i * .11, rate: 1 + i * .16 });
      for (let i = 0; i < 9 && food.length < 60; i++) { const m = new THREE.Mesh(crumb, flake); m.position.set(x + (rnd() - .5) * .5, 2.5 + rnd() * .12, .1 + rnd() * .6); bowl.add(m); food.push(m); }
    };
    const eat = m => { const i = food.indexOf(m); if (i >= 0) { bowl.remove(m); food.splice(i, 1); } };
    updates.push(dt => {
      if (!wet) return;
      life.update(dt, food, eat);
      for (let i = food.length - 1; i >= 0; i--) { const m = food[i]; m.position.y -= dt * .28; m.position.x += Math.sin(clock * 3 + i) * dt * .06; m.rotation.x += dt * 2; if (m.position.y < .5) { bowl.remove(m); food.splice(i, 1); } }
      for (const s of swim) {
        const p = s.f.position; let meal = null, near = 9;
        for (const m of food) { const d = p.distanceTo(m.position); if (d < near) { near = d; meal = m; } }
        let speed = s.speed;
        if (meal) {
          if (near < .16) eat(meal);
          s.dir = meal.position.x > p.x ? 1 : -1; speed *= 2.6;
          p.y = toward(p.y, meal.position.y, dt, 2.2); p.z = toward(p.z, meal.position.z, dt, 2.2);
        } else {
          if (p.x > 1.75) s.dir = -1; if (p.x < -1.75) s.dir = 1;
          p.y = toward(p.y, s.home.y + Math.sin(clock * .9 + s.phase) * .14, dt, 1.2); p.z = toward(p.z, s.home.z, dt, 1);
        }
        if (!meal || Math.abs(meal.position.x - p.x) > .1) p.x = Math.max(-1.85, Math.min(1.85, p.x + s.dir * speed * dt));
        s.yaw = toward(s.yaw, (s.dir > 0 ? 0 : PI) - .25 * s.dir, dt, 5);
        s.f.rotation.y = s.yaw + Math.sin(clock * (meal ? 16 : 7) + s.phase) * .09;
      }
    }); }

  // ---- cutting mat: drag to cut a line into it
  const matMesh = inner('mat').children[0], matTex = matMesh.material[4].map, matCtx = matTex.image.getContext('2d');
  let cutFrom = null;
  function cut(uv) {
    const at = [uv.x * matTex.image.width, (1 - uv.y) * matTex.image.height];
    if (cutFrom) {
      for (const [color, width, off] of [['rgba(5,20,14,.75)', 9, 0], ['rgba(225,245,235,.85)', 3, 3]]) { matCtx.strokeStyle = color; matCtx.lineWidth = width; matCtx.lineCap = 'round'; matCtx.beginPath(); matCtx.moveTo(cutFrom[0], cutFrom[1] + off); matCtx.lineTo(at[0], at[1] + off); matCtx.stroke(); }
      matTex.needsUpdate = true;
    }
    cutFrom = at;
  }

  // ---- the tank light's remote: a button sets its colour, the body steps to the next one
  { const order = ['white', 'amber', 'green', 'blue', 'purple', 'pink', 'rainbow', 'off'];
    taps.remote = hit => { tank.setLed(hit?.object.userData.led || order[(order.indexOf(tank.led.id) + 1) % order.length]); sfx.play('tap', { v: .55, x: X('remote') }); stir(1); }; }

  // ---- the water, and the tank light follows the tank
  let wet = true; // is the tank in view? On a phone it often isn't, and then its water and fish wait
  const small = []; items.aquarium.g.traverse(o => { if (o.isInstancedMesh && !o.frustumCulled) small.push(o); });
  updates.push(dt => {
    if (LITE) {
      const c = items.aquarium.g.position, half = 4.2 * items.aquarium.g.scale.x, reach = frameSize.seen * frameSize.w / frameSize.h / 2;
      const now = rig.focus ? rig.focus === 'aquarium' : Math.abs(c.x - rig.x) < reach + half;
      if (now !== wet) { wet = now; for (const o of small) o.visible = wet; }
      density(rig.focus === 'aquarium' ? 1 : .55);
    }
    if (wet) tank.update(dt, level);
  });

  // ---- exhibits: what opening, clicking again and leaving do
  const flip = taps.designer;
  const acts = {
    beyond: { again: taps.beyond },
    aquarium: { open: () => taps.aquarium(), again: h => taps.aquarium(h) },
    designer: { again: () => flip(), close: () => flip(0) },
    sketchbook: { again: taps.sketchbook },
    laptop: { open: path => { taps.laptop(1); glass.open('laptop', path); }, close: () => { taps.laptop(0); glass.close('laptop'); } },
    cube: { again: taps.cube, close: () => cube.solve() },
    envelope: { open: () => taps.envelope(1), again: () => taps.envelope(), close: () => taps.envelope(0) },
    // the phone comes up still locked; tapping a notification is what opens a page on it
    phone: { open: path => { taps.phone(1); if (path) glass.open('phone', path); }, again: hit => { const note = noteAt(hit); if (note) { glass.open('phone', note === 'game' ? '/from-the-reels/#play' : '/from-the-reels/', .1); } }, close: () => { taps.phone(0); glass.close('phone'); } },
  };
  // the notification under the pointer on the held-up phone. No hit (sim.tap) counts as the reels one.
  const noteAt = hit => (hit === undefined ? 'reels' : hit.object === phone && hit.uv ? phone.userData.lock.hit(hit.uv) : null);
  const content = cards({ stack: STACK });
  const render = () => rig.focus && (content[rig.focus] ? ui.show(rig.focus, content[rig.focus](state)) : ui.device(rig.focus));
  // every press is answered at once by the same small click; what the object does comes on top of it
  const tap = id => sfx.play('tap', { v: .55, x: id ? X(id) : 0 });
  function go(id, path) {
    stir();
    if (rig.focus === id) { if (path) glass.show(id, path); return; }
    if (rig.focus) acts[rig.focus].close?.();
    rig.set(id); clicked = true; rig.point(0, 0); acts[id].open?.(path); render(); sfx.play('glide', { v: .2, x: X(id) });
    if (ui.mark(id)) sfx.play('win', { v: .4, at: .5 });
    ui.tip.style.opacity = 0;
  }
  function leave() { if (!rig.focus) return; stir(); acts[rig.focus].close?.(); rig.set(null); ui.hide(); sfx.play('glide', { v: .13, rate: .85 }); }
  const again = hit => { stir(); tap(rig.focus); acts[rig.focus].again?.(hit); render(); };
  const stepTo = k => !rig.focus ? go(EXHIBITS.at(k > 0 ? 0 : -1)) : go(EXHIBITS[(EXHIBITS.indexOf(rig.focus) + k + EXHIBITS.length) % EXHIBITS.length]);
  ui = chrome({ on: {
    go: id => go(id), open: (id, path) => go(id, path), close: leave, prev: () => stepTo(-1), next: () => stepTo(1),
    act: what => { if (what === 'turn') taps.sketchbook(); else acts[rig.focus].again?.(); render(); },
    tap: () => { stir(); tap(); },
    light: () => setLight(bright > .5 ? 0 : 1),
    sound: () => { ui.sound(sfx.toggle()); tap(); },
  } });
  ui.sound(sfx.on);
  const glass = screens({ THREE, camera, glass: { laptop: laptop.screen, phone }, host: ui.root, on: { close: leave, lean: rig.point, tap } });

  // ---- hover, click, drag
  const names = {
    switch: ['Dimmer', 'drag it up or down'], lamp: ['Wall light', 'on / off'], title: ['The question', 'flip it'], designer: ['The designer', 'who is this?'],
    beyond: ['Beyond design', 'flip it up'], sachets: ['Coffee', 'two for later'], sketchbook: ['Process', 'how it gets made'],     envelope: ['Contact', 'open it'], mug: ['Water', 'take a sip'], phone: ['Phone', 'see my reels'], cube: ['What I work with', 'give it a turn'], laptop: ['Laptop', 'open it to see the work'],
    tools: ['Pencil cup', 'give it a shake'], aquarium: ['Aquarium', 'feed the fish'], remote: ['Remote', 'change the tank light'], mat: ['Cutting mat', 'drag to cut'],
  };
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let pointer = null, hover = null, dirty = false, slide = null, swipe = null, toured = false;
  // a loose box round each object, so a press only tests the few that are under it
  const reach = Object.fromEntries(Object.keys(items).map(id => [id, new THREE.Box3().setFromObject(items[id].g).expandByScalar(id === 'phone' || id === 'envelope' || id === 'beyond' || id === 'laptop' ? 4.5 : 1.2)]));
  function aim(x, y) { mouse.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(mouse, camera); }
  function pick(x, y) {
    aim(x, y);
    let best = null;
    for (const id in items) {
      if (!reach[id].containsPoint(ray.ray.origin) && !ray.ray.intersectsBox(reach[id])) continue;
      const h = ray.intersectObject(items[id].g, true).find(h => !h.object.isSprite && !h.object.isInstancedMesh && !h.object.userData.decor);
      if (h && (!best || h.distance < best.distance)) best = { ...h, id };
    }
    return best;
  }
  // a tap on something, from the room
  function touch(h) { if (!h) return; clicked = true; stir(); if (h.id !== 'mat' && h.id !== 'lamp') tap(h.id); if (acts[h.id]) return go(h.id); taps[h.id]?.(h); }
  view.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    const h = pick(e.clientX, e.clientY);
    if (h?.id === 'switch') { slide = { y: e.clientY, from: bright, moved: false }; view.setPointerCapture(e.pointerId); return; }
    if (h?.id === 'remote') { clicked = true; taps.remote(h); return; } // works without leaving what's open
    if (rig.focus) {
      if (h?.id === rig.focus) return again(h);
      leave();
      if (!h || h.id === 'mat' || frameSize.pan) return;
    }
    if (frameSize.pan) { swipe = { x: e.clientX, y: e.clientY, from: rig.pan, last: e.clientX, t: e.timeStamp, v: 0, h, moved: false }; view.setPointerCapture(e.pointerId); return; } // narrow window: a tap or a swipe, known on release
    if (!h) return;
    clicked = true;
    if (h.id === 'mat') { cutFrom = null; view.setPointerCapture(e.pointerId); if (h.uv && h.face.materialIndex === 4) { cut(h.uv); sfx.play('cut', { v: .3, x: h.point.x }); } return; }
    touch(h);
  });
  view.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    if (e.pointerType === 'mouse') { pointer = { x: e.clientX, y: e.clientY }; dirty = true; } // a finger doesn't hover
    if (swipe) {
      const d = e.clientX - swipe.x, unit = frameSize.seen / innerHeight;
      if (Math.hypot(d, e.clientY - swipe.y) > 8) swipe.moved = true;
      if (swipe.moved) { const dt = Math.max(1, e.timeStamp - swipe.t); swipe.v = lerp(swipe.v, (swipe.last - e.clientX) * unit / dt * 1000, .5); swipe.last = e.clientX; swipe.t = e.timeStamp; rig.slide(swipe.from - d * unit, true); ui.swipe(false); }
      return;
    }
    if (e.pointerType === 'mouse' && rig.focus !== 'laptop') rig.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    if (slide) {
      const d = slide.y - e.clientY;
      if (Math.abs(d) > 4) slide.moved = true;
      if (slide.moved) setLight(slide.from + d / (innerHeight * .12));
      return;
    }
    if (!cutFrom) return;
    aim(e.clientX, e.clientY);
    const h = ray.intersectObject(matMesh)[0]; if (h?.face.materialIndex === 4) cut(h.uv);
  });
  const release = () => {
    if (slide) { setLight(slide.moved ? (bright > .5 ? 1 : bright < .12 ? 0 : bright) : (slide.from > .5 ? 0 : 1)); slide = null; }
    cutFrom = null;
  };
  view.addEventListener('pointerup', e => {
    if (!e.isPrimary) return;
    const s = swipe; swipe = null; release();
    if (s?.moved) rig.slide(rig.pan + (e.timeStamp - s.t < 80 ? s.v * .22 : 0)); // glides on after a flick
    else if (s) { ui.swipe(false); touch(s.h); }
  });
  view.addEventListener('pointercancel', () => { swipe = null; release(); });
  view.addEventListener('pointerleave', () => { pointer = null; hover = null; ui.tip.style.opacity = 0; rig.point(0, 0); });
  window.addEventListener('keydown', e => {
    if (e.target.closest?.('#ui button, #ui a') && (e.code === 'Space' || e.code === 'Enter')) return;
    if (e.code === 'Escape') leave();
    else if (e.code === 'ArrowLeft') stepTo(-1);
    else if (e.code === 'ArrowRight') stepTo(1);
    else if (e.code === 'KeyL') setLight(bright > .5 ? 0 : 1);
  });

  // small things lift toward you when pointed at
  const lifts = Object.fromEntries(Object.keys(items).filter(id => !['mat', 'lamp', 'aquarium', 'switch', 'cap'].includes(id)).map(id => [id, { k: 0, s: items[id].g.scale.x }]));
  updates.push(dt => {
    for (const id in lifts) { const l = lifts[id]; l.k = toward(l.k, hover === id && !rig.focus ? 1 : 0, dt, 12); items[id].g.scale.setScalar(l.s * (1 + l.k * .045)); }
    if (opened && !slide && !toured) { toured = true; if (frameSize.pan) { rig.slide(0); ui.swipe(true); } } // lights on: over to the board
    placeTankLight();
    rig.step(dt); glass.step(dt);
    ui.hint.style.visibility = rig.focus ? 'hidden' : 'visible';
    if (!opened) { // the hint sits beside the dimmer, or under it when the window's edge is too close
      let p = items.switch.g.position.clone().add(V(-1, 0, .3)).project(camera);
      const under = (p.x + 1) / 2 * innerWidth < ui.hint.offsetWidth + 10; ui.hint.classList.toggle('under', under);
      if (under) p = items.switch.g.position.clone().add(V(0, -1.75 * items.switch.g.scale.x, .3)).project(camera);
      const x = (p.x + 1) / 2 * innerWidth, left = under ? Math.max(x, ui.hint.offsetWidth / 2 + 10) : x; ui.hint.style.left = left + 'px'; ui.hint.style.setProperty('--tip', x - left + 'px'); // its arrow stays on the dimmer
      ui.hint.style.top = (1 - p.y) / 2 * innerHeight + 'px';
    }
  });

  window.addEventListener('resize', fit); fit();
  const step = dt => { clock += dt; for (const u of updates) u(dt); };
  window.sim = {
    tap: id => (acts[id] ? (rig.focus === id ? again() : go(id)) : taps[id]()), light: setLight, close: leave, point: rig.point,
    step, draw() { shades.redraw(); draw(); }, renderer, scene, camera, sfx,
    get grade() { return GRADES[grade]; }, ids: Object.keys(taps), open: go, glass,
  };

  // Watches the real frame rate. Too slow for a second: one step less sharp. If that didn't help (a phone saving
  // power shows 30 a second whatever you draw), it goes back up and stops trying.
  let frames = 0, spent = 0, warm = 90, before = 0, settled = false;
  function watch(dt) {
    if (settled || glass.live || dt > .25) { frames = spent = 0; return; }
    if (warm > 0) { warm--; return; }
    frames++; spent += dt; if (spent < 1.2) return;
    const each = spent / frames; frames = spent = 0;
    if (before && each > before * .93) { grade--; settled = true; before = 0; fit(); return; }
    before = 0;
    if (each > 1 / 45 && grade < GRADES.length - 1) { before = each; grade++; warm = 20; fit(); }
  }

  let last = null, n = 0, seen = null;
  renderer.setAnimationLoop(ms => {
    const gap = (ms - (last ?? ms - 16.7)) / 1000;
    if (gap >= 0 && gap < .010) return; // a 120 Hz screen: every second frame is enough
    last = ms; watch(gap);
    // one step per picture, however slow the device: catching up with many small steps only made it slower
    const time = Math.min(.1, Math.max(0, gap)), parts = Math.max(1, Math.ceil(time / .034)); for (let i = 0; i < parts; i++) step(time / parts);
    if (hover !== seen) { seen = hover; stir(.6); }
    stirred -= time; n++;
    if (shades.stale || rig.focus === 'phone' || (stirred > 0 ? !LITE || n % 2 === 0 : n % 8 === 0)) shades.redraw();
    if (dirty && pointer) {
      dirty = false; const h = pick(pointer.x, pointer.y); hover = h?.id || null;
      view.style.cursor = slide ? 'ns-resize' : rig.focus === 'phone' && hover === 'phone' && !noteAt(h) ? 'default' : hover ? (hover === 'mat' ? 'crosshair' : hover === 'switch' ? 'ns-resize' : 'pointer') : 'default';
      const show = hover && names[hover] && !rig.focus && !slide && !(hover === 'switch' && !opened);
      ui.tip.style.opacity = show ? 1 : 0;
      if (show) { ui.tip.innerHTML = `${names[hover][0]}<i>${names[hover][1]}</i>`; ui.tip.style.transform = `translate(${Math.min(innerWidth - 180, pointer.x + 16)}px, ${pointer.y + 18}px)`; }
    }
    if (!glass.calm || n % 5 === 0) draw(); // a page is open: leave the graphics card to it
  });
  setLight(0);
}
