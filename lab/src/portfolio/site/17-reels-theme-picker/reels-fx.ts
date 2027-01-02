/*
  /from-the-reels/ effects: cards tilt and catch the light, the mat's grid lights
  up around the cursor, the round buttons lean toward it, and the background
  picker wipes each new background out from itself. Values: config/reels-fx.json (?tweak).
  Pointer effects need a mouse; all motion is off with reduced motion.
*/
import saved from '../config/reels-fx.json';

export function mountReelsFx(page: HTMLElement) {
  const fx = { ...saved };
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const apply = () => {
    for (const k of ['tilt', 'lift', 'glare'] as const) page.style.setProperty(`--fx-${k}`, String(fx[k]));
    page.style.setProperty('--fx-spot', `${fx.spotlight}px`);
  };
  apply();

  let pulled: HTMLElement | null = null;
  let tilted: HTMLElement | null = null;
  const rest = () => {
    if (pulled) pulled.style.translate = '';
    tilted?.style.removeProperty('--px');
    tilted?.style.removeProperty('--py');
    pulled = tilted = null;
  };

  page.addEventListener('pointermove', (e) => {
    if (!mouse.matches || still.matches) return;
    page.style.setProperty('--cx', `${e.clientX}px`);
    page.style.setProperty('--cy', `${e.clientY}px`);
    const target = e.target as HTMLElement;
    const card = target.closest<HTMLElement>('.rp-card');
    const icon = target.closest<HTMLElement>('.rp-icon');
    if (card !== tilted || icon !== pulled) rest();
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--px', String((e.clientX - r.left) / r.width));
      card.style.setProperty('--py', String((e.clientY - r.top) / r.height));
      tilted = card;
    }
    if (icon) {
      const r = icon.getBoundingClientRect();
      icon.style.translate = `${(e.clientX - r.left - r.width / 2) * fx.magnet}px ${(e.clientY - r.top - r.height / 2) * fx.magnet}px`;
      pulled = icon;
    }
  });
  page.addEventListener('pointerleave', rest);

  // Background switch: the Theme button opens a picker (this season, the sceneries, the plain ones)
  const plain: [string, string][] = [['mat', 'Cutting mat'], ['paper', 'Paper'], ['night', 'Night'], ['ps2', 'PS2'], ['vox', 'Vox']];
  const themes = [...page.querySelectorAll<HTMLButtonElement>('[data-look]')];
  let picker: HTMLElement | null = null;
  let opener: HTMLButtonElement | null = null;

  // value: 'season', 'scene:<id>' or a plain background
  const choose = (value: string) => {
    const scene = value === 'season' ? root.dataset.rpSeason! : value.startsWith('scene:') ? value.slice(6) : '';
    const set = () => {
      if (scene) root.dataset.rpScene = scene;
      root.dataset.rpLook = scene ? 'scene' : value;
    };
    // "This season" forgets the pick, so it keeps changing with the calendar
    try { value === 'season' ? localStorage.removeItem('reels-look') : localStorage.setItem('reels-look', value); } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has('scene')) {
      url.searchParams.delete('scene');
      history.replaceState(history.state, '', url);
    }
    if (!document.startViewTransition || still.matches || !picker) return set();
    const b = picker.getBoundingClientRect();
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('rp-wipe');
    const t = document.startViewTransition(set);
    t.ready.then(() =>
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: fx.wipe, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }),
    ).catch(() => {});
    t.finished.finally(() => root.classList.remove('rp-wipe'));
  };

  const close = () => {
    if (!picker || picker.hidden) return;
    picker.hidden = true;
    themes.forEach((button) => button.setAttribute('aria-expanded', 'false'));
    opener?.focus();
  };

  const build = async () => {
    const { held, scenes } = await import('./reels-scenes');
    if (picker) return picker;
    const option = (value: string, name: string) => `<option value="${value}">${name}</option>`;
    const box = document.createElement('div');
    box.className = 'rp-pick';
    box.hidden = true;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Background');
    box.innerHTML = `<button type="button" aria-label="Previous background">‹</button><select aria-label="Background">${
      option('season', 'Auto (by season)')
    }<optgroup label="Sceneries">${
      Object.keys(scenes).filter((id) => !held(id)).map((id) => option(`scene:${id}`, scenes[id].name)).join('')
    }</optgroup><optgroup label="Plain">${
      plain.map(([value, name]) => option(value, name)).join('')
    }</optgroup></select><button type="button" aria-label="Next background">›</button><button type="button" aria-label="Close">×</button>`;
    const select = box.querySelector('select')!;
    const [prev, next, shut] = box.querySelectorAll('button');
    const step = (by: number) => {
      select.selectedIndex = (select.selectedIndex + by + select.options.length) % select.options.length;
      choose(select.value);
    };
    select.addEventListener('change', () => choose(select.value));
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    shut.addEventListener('click', close);
    page.append(box);
    return (picker = box);
  };

  themes.forEach((button) => {
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', async () => {
      if (picker && !picker.hidden) return close();
      const box = await build();
      const select = box.querySelector('select')!;
      let saved: string | null = null;
      try { saved = localStorage.getItem('reels-look'); } catch {}
      select.value = saved ?? (root.dataset.rpLook === 'scene' ? 'season' : root.dataset.rpLook!);
      box.hidden = false;
      opener = button;
      themes.forEach((b) => b.setAttribute('aria-expanded', 'true'));
      select.focus({ preventScroll: true });
    });
  });
  addEventListener('keydown', (e) => e.key === 'Escape' && close());

  if (new URLSearchParams(location.search).has('tweak')) {
    import('./config-pane').then(({ mountConfigPane }) =>
      mountConfigPane({
        title: 'Reels effects', settings: fx, saved: { ...saved }, saveUrl: null, onChange: apply,
        build: (pane) => {
          pane.addBinding(fx, 'tilt', { min: 0, max: 20, step: 0.5 });
          pane.addBinding(fx, 'lift', { min: 0, max: 20, step: 1 });
          pane.addBinding(fx, 'glare', { min: 0, max: 1, step: 0.05 });
          pane.addBinding(fx, 'spotlight', { min: 0, max: 500, step: 10 });
          pane.addBinding(fx, 'magnet', { min: 0, max: 0.8, step: 0.05 });
          pane.addBinding(fx, 'wipe', { min: 0, max: 1500, step: 50, label: 'wipe ms' });
        },
      }),
    );
  }
}
