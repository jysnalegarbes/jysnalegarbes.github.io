/*
  UIXnMATCH motion library: card behaviour.
  - scales each 320×240 .ui-stage to its card width
  - runs a card's JS (if any) against its stage
  - animates only cards on screen (data-run), plus a global Pause
  - category / search filter, Copy prompt / Copy code, larger preview dialog
*/

type Entry = { prompt: string; code: string; js: string };

const STAGE_W = 320;

function runJs(stage: HTMLElement, js: string) {
  if (!js) return;
  try {
    new Function('root', js)(stage);
  } catch (err) {
    console.warn('[uix-library] card script failed', err);
  }
}

export function mountLibrary(root: HTMLElement) {
  const data: Record<string, Entry> = JSON.parse(root.ownerDocument.getElementById('ul-data')?.textContent || '{}');
  const cards = [...root.querySelectorAll<HTMLElement>('[data-ul-card]')];

  // ---- scale previews ----
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const box = e.target as HTMLElement;
      box.style.setProperty('--k', String(box.clientWidth / STAGE_W));
    }
  });

  // ---- run only what is visible ----
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) (e.target as HTMLElement).toggleAttribute('data-run', e.isIntersecting);
    },
    { rootMargin: '120px 0px' },
  );

  for (const card of cards) {
    const box = card.querySelector<HTMLElement>('.ul-card__stage');
    const stage = card.querySelector<HTMLElement>('.ui-stage');
    if (box) ro.observe(box);
    io.observe(card);
    if (stage) runJs(stage, data[card.dataset.ulCard!]?.js);
  }

  // ---- pause all ----
  const pause = root.querySelector<HTMLButtonElement>('[data-ul-pause]');
  pause?.addEventListener('click', () => {
    const on = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(on));
    pause.textContent = on ? 'Play animations' : 'Pause animations';
    root.toggleAttribute('data-paused', on);
  });

  // ---- filter: category (hash) + search ----
  const title = root.querySelector<HTMLElement>('[data-ul-title]');
  const empty = root.querySelector<HTMLElement>('[data-ul-empty]');
  const search = root.querySelector<HTMLInputElement>('[data-ul-search]');
  const links = [...root.querySelectorAll<HTMLAnchorElement>('[data-ul-cat]')];

  const apply = () => {
    const cat = location.hash.slice(1) || 'all';
    const q = (search?.value || '').trim().toLowerCase();
    let shown = 0;
    for (const card of cards) {
      const ok = (cat === 'all' || card.dataset.cat === cat) && (!q || card.dataset.search!.includes(q));
      card.hidden = !ok;
      if (ok) shown++;
    }
    let label = 'All animations';
    for (const a of links) {
      const on = a.dataset.ulCat === cat;
      if (on) {
        a.setAttribute('aria-current', 'true');
        label = a.querySelector('span')?.textContent || label;
      } else a.removeAttribute('aria-current');
    }
    if (title) title.textContent = q ? `${label} · “${search!.value.trim()}”` : label;
    if (empty) empty.hidden = shown > 0;
  };

  window.addEventListener('hashchange', () => {
    apply();
    window.scrollTo({ top: 0 });
  });
  search?.addEventListener('input', apply);
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(t.tagName)) {
      e.preventDefault();
      search?.focus();
    }
  });
  apply();

  // ---- copy ----
  const copy = async (btn: HTMLButtonElement, id: string) => {
    const kind = btn.dataset.ulCopy as 'prompt' | 'code';
    const text = data[id]?.[kind];
    if (!text) return;
    const label = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied ✓';
    } catch {
      btn.textContent = 'Copy failed';
    }
    setTimeout(() => (btn.textContent = label), 1400);
  };

  // ---- larger preview ----
  const dialog = root.querySelector<HTMLDialogElement>('[data-ul-dialog]');
  const dStage = root.querySelector<HTMLElement>('[data-ul-dialog-stage]');
  let openId = '';

  const fitDialog = () => {
    const fit = dStage?.firstElementChild as HTMLElement | null;
    if (fit && dStage) fit.style.setProperty('--k', String(Math.min(dStage.clientWidth / STAGE_W, dStage.clientHeight / 240)));
  };

  const open = (card: HTMLElement) => {
    if (!dialog || !dStage) return;
    openId = card.dataset.ulCard!;
    const fit = document.createElement('div');
    fit.innerHTML = card.querySelector('.ui-stage')!.outerHTML;
    // built at runtime, so it gets inline styles (the page's scoped CSS can't reach it)
    fit.style.cssText =
      'position:absolute;left:50%;top:50%;width:320px;height:240px;transform:translate(-50%,-50%) scale(var(--k,1))';
    dStage.replaceChildren(fit);
    runJs(fit.firstElementChild as HTMLElement, data[openId]?.js);
    dialog.querySelector('[data-ul-dialog-title]')!.textContent = card.querySelector('h3')!.textContent;
    dialog.querySelector('[data-ul-dialog-desc]')!.textContent = card.querySelector('p')!.textContent;
    dialog.showModal();
    fitDialog();
  };

  window.addEventListener('resize', () => dialog?.open && fitDialog());
  dialog?.addEventListener('close', () => dStage?.replaceChildren());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const btn = t.closest<HTMLButtonElement>('[data-ul-copy]');
    if (btn) {
      const id = btn.closest('[data-ul-card]')?.getAttribute('data-ul-card') || openId;
      copy(btn, id);
      return;
    }
    if (t.closest('[data-ul-close]')) return dialog?.close();
    const ex = t.closest<HTMLElement>('[data-ul-expand]');
    if (ex) open(ex.closest<HTMLElement>('[data-ul-card]')!);
  });
}
