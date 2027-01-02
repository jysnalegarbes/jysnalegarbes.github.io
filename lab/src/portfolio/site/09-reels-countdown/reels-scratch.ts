/*
  "Coming soon" cards on /from-the-reels/: a silver layer to scratch off with
  the pointer (or Enter), showing one small clue, and a countdown to the post.
*/
const BRUSH = 18; // CSS px
const CLEAR_AT = 0.5; // this much scratched → the rest falls away

export function mountScratch(root: HTMLElement) {
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-scratch]').forEach(foil);

  const clocks = [...root.querySelectorAll<HTMLElement>('[data-until]')];
  const two = (n: number) => String(n).padStart(2, '0');
  const tick = () =>
    clocks.forEach((el) => {
      const s = Math.floor((Date.parse(el.dataset.until!) - Date.now()) / 1000);
      const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
      if (s <= 0 && el.dataset.href) {
        if (!el.firstElementChild) el.innerHTML = `<a href="${el.dataset.href}">Out now. Open it →</a>`;
        return;
      }
      el.textContent = s <= 0 ? 'Dropping now. Refresh!' : `${d ? `${d}d ` : ''}${two(h)}:${two(m)}:${two(s % 60)}`;
    });
  tick();
  setInterval(tick, 1000);
}

function foil(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  let last: [number, number] | null = null;
  let done = false;
  let touched = false;

  const paint = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || done || touched) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, w, h);
    ['#9aa3a0', '#e6ebe9', '#aab3b0', '#d9dfdd', '#8f9996'].forEach((c, i) => g.addColorStop(i / 4, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 40; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(20,25,24,0.14)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
    }
    ctx.fillStyle = '#141918';
    ctx.textAlign = 'center';
    ctx.font = "800 17px 'Archivo Variable', sans-serif";
    ctx.fillText('Scratch to peek', w / 2, h / 2);
    ctx.font = "600 12px 'Archivo Variable', sans-serif";
    ctx.fillText('Coming soon', w / 2, h / 2 + 20);
  };
  new ResizeObserver(paint).observe(canvas);

  const finish = () => {
    done = true;
    canvas.classList.add('is-clear');
  };

  const scratch = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const at: [number, number] = [e.clientX - r.left, e.clientY - r.top];
    touched = true;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = BRUSH * 2;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(...(last ?? at));
    ctx.lineTo(at[0], at[1] + 0.01);
    ctx.stroke();
    last = at;
  };

  const measure = () => {
    last = null;
    if (done || !touched) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let gone = 0, all = 0;
    for (let i = 3; i < data.length; i += 4 * 97) {
      all++;
      if (data[i] < 40) gone++;
    }
    if (gone / all > CLEAR_AT) finish();
  };

  // A mouse scratches by moving over the card; a finger or pen by dragging
  canvas.addEventListener('pointerdown', scratch);
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.buttons) scratch(e);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => canvas.addEventListener(t, measure));
  canvas.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    finish();
  });
}
