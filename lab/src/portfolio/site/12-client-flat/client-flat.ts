// The Client: a chat bubble throws requests, the cursor knocks them back until it approves.
import { GREEN, INK, PAPER, RED, SANS, SERIF, box, clamp, floats, pick, rand, sprite, wrap, type Env, type Game, type Sprite } from './kit';

import * as locks from './locks';

type Kind = 'ask' | 'also' | 'love';
interface Note { kind: Kind; s: Sprite; x: number; y: number; vx: number; vy: number; a: number; back: boolean; age: number }

const ASKS = ['Make it pop', 'Final_v7_FINAL', 'Can you do it by tonight?', 'Make the logo bigger', 'My nephew says it needs red', 'Same, but different', 'Can we see 5 more options?', 'I sent it on 3 other apps', 'It should feel more… blue', "Let's go back to version 1", 'Quick change, 2 minutes', 'Can you make it move?'];
const MOODS = ['Quick favor…', 'Just one more thing', 'Hmm. Getting there', 'OK, almost…'];

export default function client(env: Env): Game {
  const { ctx: c, cfg } = env;
  const pop = floats();
  const small = env.W < 700;
  const text = small ? 14 : 17;
  const note = (words: string, bg: string, fg: string, size = text) => {
    const width = Math.min(size * 11.5, words.length * size * 0.62 + size * 2);
    const rows = Math.ceil((words.length * size * 0.6) / (width - size * 1.8));
    const w = Math.max(size * 6, width), h = rows * size * 1.25 + size * 1.5;
    return sprite(w, h + 9, (g) => {
      box(g, 0, 0, w, h, size * 0.9, bg);
      g.beginPath();
      g.moveTo(w * 0.62, h - 1);
      g.lineTo(w * 0.8, h - 1);
      g.lineTo(w * 0.82, h + 9);
      g.fill();
      g.fillStyle = fg;
      g.font = `700 ${size}px ${SANS}`;
      wrap(g, words, size * 0.95, size * 1.6, w - size * 1.6, size * 1.25);
    });
  };
  const asks = ASKS.map((t) => note(t, PAPER, INK));
  const also = note('And one more thing…', '#ffd84a', INK);
  const bits = ['Also this', 'And this'].map((t) => note(t, '#ffd84a', INK, text * 0.9));
  const love = note('Love it! ♥', GREEN, INK);

  const bw = Math.min(380, env.W * 0.7), bh = bw * 0.46;
  const boss = { x: env.W / 2, y: env.top + 46 + bh / 2, hurt: 0, approval: 0, clock: 0 };
  let notes: Note[] = [];
  let bitsOfPaper: { x: number; y: number; vx: number; vy: number; a: number; color: string; age: number }[] = [];
  let score = 0, lives = cfg.client.lives, round = 1, next = 1.6, won = 0, count = 0, over = false, flash = 0;
  let aim = { x: env.W / 2, y: env.H * 0.72 };
  const hand = { ...aim, vx: 0 };
  const slow = env.still ? 0.75 : 1;
  env.say(env.touch ? 'Drag the cursor into each request to send it back' : 'Move the cursor into each request to send it back');
  const status = () => env.status(`${lives} ${lives === 1 ? 'life' : 'lives'} · Client ${round}`);
  status();

  const send = (kind: Kind, s: Sprite, x = boss.x + rand(-0.3, 0.3) * bw, y = boss.y + bh * 0.4, vy?: number) => {
    const speed = env.H * (0.27 + round * 0.035 + boss.approval * 0.08) * cfg.client.speed;
    const to = rand(0.12, 0.88) * env.W;
    notes.push({ kind, s, x, y, vx: ((to - x) / (env.H - y)) * speed, vy: vy ?? speed, a: rand(-0.12, 0.12), back: false, age: 0 });
  };

  const swat = (n: Note) => {
    env.shake(3);
    env.sound('cut', rand(0.95, 1.15));
    if (n.kind === 'love') {
      lives = Math.min(cfg.client.lives, lives + 1);
      pop.add('+1 life', n.x, n.y, GREEN);
      env.sound('win', 1.2);
      status();
      return true;
    }
    if (n.kind === 'also') {
      bits.forEach((s, i) => {
        send('ask', s, n.x + (i ? 40 : -40), n.y - 20);
        const b = notes.at(-1)!;
        b.vx = (i ? 1 : -1) * rand(60, 130);
        b.vy = -env.H * 0.35;
      });
      return true;
    }
    n.back = true;
    n.vx = clamp(hand.vx * 0.35, -500, 500);
    n.vy = -env.H * 0.9;
    env.score(++score);
    return false;
  };

  const hit = () => {
    boss.hurt = 1;
    boss.approval = Math.min(1, boss.approval + 1 / (cfg.client.hits + (round - 1) * 2));
    env.sound('pop', 0.9 + boss.approval * 0.7);
    if (boss.approval < 0.999) return;
    won = 2.4;
    const first = !locks.approved();
    locks.approve();
    if (first) env.say('Approved! That’s your key to three more games');
    notes = [];
    score += 10;
    env.score(score);
    env.sound('win');
    env.shake(8);
    pop.add('Approved! +10', env.W / 2, env.H * 0.55, GREEN);
    if (!env.still) for (let i = 0; i < 60; i++) bitsOfPaper.push({ x: boss.x, y: boss.y, vx: rand(-520, 520), vy: rand(-620, 120), a: rand(0, 6), color: pick([PAPER, GREEN, '#ffd84a', '#ffb0c4', '#8fb8ff']), age: 0 });
  };

  const point = (x: number, y: number) => { aim = { x, y: env.touch ? y - 56 : y }; };

  const face = () => {
    const happy = won > 0, k = bw / 380, mad = 1 - boss.approval;
    const jolt = env.still ? 0 : boss.hurt * 10;
    c.save();
    c.translate(boss.x + rand(-jolt, jolt), boss.y + (env.still ? 0 : Math.sin(boss.clock * 2.4) * 5) - boss.hurt * 10);
    c.rotate(boss.hurt * 0.05);
    c.scale(1 + boss.hurt * 0.04, 1 - boss.hurt * 0.06);
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.roundRect(-bw / 2 + 8, -bh / 2 + 14, bw, bh, 44 * k);
    c.fill();
    const skin = happy ? GREEN : boss.hurt > 0.5 ? '#ffd9d2' : PAPER;
    box(c, -bw / 2, -bh / 2, bw, bh, 44 * k, skin);
    c.beginPath();
    c.moveTo(-bw * 0.3, bh / 2 - 2);
    c.lineTo(-bw * 0.12, bh / 2 - 2);
    c.lineTo(-bw * 0.33, bh / 2 + 34 * k);
    c.fill();
    c.strokeStyle = c.fillStyle = INK;
    c.lineCap = 'round';
    c.lineWidth = 8 * k;
    // Eyes look at the cursor
    const lx = clamp((hand.x - boss.x) / 60, -7, 7) * k;
    for (const side of [-1, 1]) {
      const ex = side * 62 * k, ey = -14 * k;
      c.beginPath();
      if (happy) c.arc(ex, ey + 6 * k, 17 * k, Math.PI * 1.1, Math.PI * 1.9);
      else {
        const blink = boss.clock % 3.7 < 0.12 ? 0.1 : 1;
        c.ellipse(ex + lx, ey, 12 * k, 15 * k * blink, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(ex - side * 26 * k, ey - (24 - mad * 8) * k);
        c.lineTo(ex + side * 22 * k, ey - (28 + mad * 12) * k);
      }
      c.stroke();
    }
    // Typing: the mouth becomes three dots just before a request
    if (!happy && next < 0.45) {
      for (const i of [-1, 0, 1]) {
        c.beginPath();
        c.arc(i * 24 * k, 42 * k - Math.abs(Math.sin(boss.clock * 9 + i)) * 7 * k, 7 * k, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      c.beginPath();
      if (happy) c.arc(0, 22 * k, 30 * k, 0.15, Math.PI - 0.15);
      else {
        const curve = (boss.approval - 0.5) * 34 * k;
        c.moveTo(-26 * k, 42 * k);
        c.quadraticCurveTo(0, 42 * k + curve, 26 * k, 42 * k);
      }
      c.stroke();
    }
    c.restore();
  };

  return {
    down: point,
    move: point,
    frame(real) {
      const dt = real * slow;
      boss.clock += dt;
      boss.hurt *= Math.exp(-dt * 7);
      flash = Math.max(0, flash - dt * 2.5);
      boss.x = env.W / 2 + (env.still ? 0 : Math.sin(boss.clock * (0.6 + round * 0.1)) * (env.W - bw) * 0.32);
      const was = hand.x, ease = 1 - Math.exp(-real * 32);
      hand.x += (aim.x - hand.x) * ease;
      hand.y += (aim.y - hand.y) * ease;
      if (real > 0) hand.vx += ((hand.x - was) / real - hand.vx) * 0.4;

      if (won > 0) {
        won -= dt;
        if (won <= 0) {
          round++;
          boss.approval = 0;
          next = 1.2;
          status();
          pop.add(`Client ${round} has a few thoughts`, env.W / 2, env.H * 0.5);
        }
      } else if (!over && (next -= dt * cfg.client.pace) <= 0) {
        count++;
        if (count % 9 === 0 && lives < cfg.client.lives) send('love', love);
        else if (count % 5 === 0) send('also', also);
        else send('ask', pick(asks));
        next = rand(1.05, 1.45) / (1 + (round - 1) * 0.16 + boss.approval * 0.35);
      }

      for (const n of [...notes]) {
        n.age += dt;
        if (n.back) {
          // Sent back: it bends toward the client
          const dx = boss.x - n.x, dy = boss.y - n.y, d = Math.hypot(dx, dy) || 1, v = env.H * 1.15, k = 1 - Math.exp(-dt * 7);
          n.vx += ((dx / d) * v - n.vx) * k;
          n.vy += ((dy / d) * v - n.vy) * k;
          n.a += dt * 9;
          if (d < bh * 0.55 && won <= 0) {
            notes = notes.filter((o) => o !== n);
            hit();
            continue;
          }
        } else if (n.vy < env.H * 0.3) n.vy += env.H * 0.9 * dt;
        n.x = clamp(n.x + n.vx * dt, n.s.w / 2, env.W - n.s.w / 2);
        n.y += n.vy * dt;
        if (n.back || over) continue;
        const near = Math.hypot(hand.x - clamp(hand.x, n.x - n.s.w / 2, n.x + n.s.w / 2), hand.y - clamp(hand.y, n.y - n.s.h / 2, n.y + n.s.h / 2));
        if (near < 24 && n.age > 0.2) {
          if (swat(n)) notes = notes.filter((o) => o !== n);
        } else if (n.y > env.H + n.s.h / 2) {
          notes = notes.filter((o) => o !== n);
          if (n.kind === 'love') continue;
          lives--;
          flash = 1;
          env.shake(10);
          env.sound('hit');
          pop.add('Now you have to do it', n.x, env.H - 40, RED);
          status();
          if (lives <= 0) {
            over = true;
            env.end(score);
          }
        }
      }

      // Approval bar
      const w = Math.min(bw, 300), y = env.top + 4;
      box(c, env.W / 2 - w / 2, y, w, 12, 6, 'rgba(244,241,230,.18)');
      if (boss.approval > 0.02) box(c, env.W / 2 - w / 2, y, w * boss.approval, 12, 6, GREEN);
      c.textAlign = 'center';
      c.fillStyle = PAPER;
      c.font = `italic 700 ${small ? 17 : 21}px ${SERIF}`;
      c.fillText(won > 0 ? 'Approved!' : MOODS[Math.min(3, Math.floor(boss.approval * 4))], boss.x, boss.y + bh / 2 + (small ? 40 : 52));
      c.textAlign = 'left';
      face();

      for (const n of notes) {
        c.save();
        c.translate(n.x, n.y);
        c.rotate(n.a);
        c.shadowColor = 'rgba(0,0,0,.4)';
        c.shadowBlur = 14;
        c.shadowOffsetY = 8;
        c.drawImage(n.s.image, -n.s.w / 2, -n.s.h / 2, n.s.w, n.s.h);
        c.restore();
      }

      bitsOfPaper = bitsOfPaper.filter((s) => (s.age += dt) < 1.8);
      for (const s of bitsOfPaper) {
        s.vy += 700 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        c.save();
        c.translate(s.x, s.y);
        c.rotate(s.a + s.age * 6);
        c.globalAlpha = Math.min(1, (1.8 - s.age) * 2);
        c.fillStyle = s.color;
        c.fillRect(-6, -4, 12, 8);
        c.restore();
      }

      // The cursor: an oversized arrow, leaning into its movement
      c.save();
      c.translate(hand.x, hand.y);
      c.rotate(clamp(hand.vx / 2600, -0.5, 0.5));
      c.scale(2.3, 2.3);
      c.translate(-6, -8);
      c.beginPath();
      for (const [px, py] of [[0, 0], [0, 17], [4, 13.4], [6.8, 19.6], [10, 18.2], [7.200, 12.200], [12.500, 12]]) c.lineTo(px, py);
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = GREEN;
      c.fill();
      c.restore();

      if (flash) {
        c.fillStyle = `rgba(242,84,61,${flash * 0.22})`;
        c.fillRect(-20, -20, env.W + 40, env.H + 40);
      }
      pop.draw(c, dt, env.W);
    },
  };
}
