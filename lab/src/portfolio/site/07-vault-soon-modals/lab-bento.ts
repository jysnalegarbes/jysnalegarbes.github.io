/*
  The Vault (/lab/): category cards that open a modal.
  Previews run only while on screen and while no modal is open; the modal
  grows out of the card that opened it. The URL hash is the state: #effects is
  a list, #effects/<id> one item inside the same modal, #prompts/<id> a picked
  prompt. Each level is a history entry, so browser Back walks out the same way.
*/
import * as auth from './vault-auth';
import { mountAccount } from './lab-account';

type Entry = { prompt: string; code: string; js: string };

const root = document.documentElement;

export function mountBento(el: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const data: Record<string, Entry> = JSON.parse(document.getElementById('lb-data')?.textContent || '{}');
  const cards = [...el.querySelectorAll<HTMLButtonElement>('[data-lb-open]')];
  const dialogs = [...el.querySelectorAll<HTMLDialogElement>('[data-lb-modal]')];
  const account = auth.configured ? mountAccount(el) : null;

  // ---- effect canvases / CSS scenes: the library's card contract ----
  const boot = (card: HTMLElement) => {
    if (card.dataset.booted) return;
    card.dataset.booted = '1';
    // [data-ul-card] sits on the scaled wrapper, so a preview keeps running wherever it is moved
    const stage = card.querySelector<HTMLElement>('.ui-stage');
    const js = data[card.dataset.ulCard!]?.js;
    if (!stage || !js) return;
    try {
      new Function('root', js)(stage);
    } catch (err) {
      console.warn('[lab-bento] card script failed', err);
    }
  };
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const box = e.target as HTMLElement;
      const w = box.clientWidth, h = box.clientHeight;
      if (!w) continue;
      // The card preview covers its box, the modal tiles fit their width
      const k = box.hasAttribute('data-cover') ? Math.max(w / 320, h / 240) : w / 320;
      box.style.setProperty('--k', String(k));
    }
  });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const card = e.target as HTMLElement;
        const covered = !card.closest('dialog') && dialogs.some((d) => d.open);
        card.toggleAttribute('data-run', e.isIntersecting && !covered);
        if (e.isIntersecting) boot(card);
      }
    },
    { rootMargin: '80px 0px' },
  );
  el.querySelectorAll<HTMLElement>('[data-ul-card]').forEach((c) => io.observe(c));
  el.querySelectorAll<HTMLElement>('[data-fit]').forEach((b) => ro.observe(b));

  // ---- videos: card loops play on screen, modal ones on hover / focus ----
  const videos = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && !still) v.play().catch(() => {});
      else v.pause();
    }
  });
  el.querySelectorAll<HTMLVideoElement>('video[data-auto]').forEach((v) => {
    videos.observe(v);
    if (still && v.closest('dialog')) v.controls = true; // nothing autoplays: let them press play
  });
  el.querySelectorAll<HTMLElement>('[data-reel]').forEach((item) => {
    const v = item.querySelector('video')!;
    const play = () => v.play().catch(() => {});
    item.addEventListener('pointerenter', play);
    item.addEventListener('pointerleave', () => v.pause());
    v.addEventListener('click', () => (v.paused ? play() : v.pause()));
  });

  // ---- template iframes: scaled to their tile, loaded when the modal opens ----
  const frames = new ResizeObserver((entries) => {
    for (const e of entries) {
      const stage = e.target as HTMLElement;
      stage.style.setProperty('--k', String(stage.clientWidth / Number(stage.dataset.width)));
    }
  });
  el.querySelectorAll<HTMLElement>('[data-frame]').forEach((s) => frames.observe(s));

  // ---- one live preview per effect: it moves to where it is needed, then goes home ----
  let lent: { fit: HTMLElement; home: HTMLElement } | null = null;
  const giveBack = () => {
    lent?.home.append(lent.fit);
    lent = null;
  };
  const borrow = (id: string, slot: HTMLElement) => {
    giveBack();
    const fit = el.querySelector<HTMLElement>(`[data-lb-modal="effects"] [data-lb-list] [data-ul-card="${id}"]`);
    if (!fit) return;
    lent = { fit, home: fit.parentElement! };
    slot.replaceChildren(fit);
  };

  // ---- modal ----
  const part = <T extends HTMLElement>(box: ParentNode, name: string) => box.querySelector<T>(`[data-d="${name}"]`)!;
  const find = (box: ParentNode, attr: string, id: string) =>
    [...box.querySelectorAll<HTMLElement>(`[${attr}]`)].find((n) => n.getAttribute(attr) === id) ?? null;
  const setCopy = (b: HTMLElement, copy: string, text = '') => {
    b.dataset.copy = copy;
    b.dataset.text = text;
  };

  // A new iframe each time: changing the src of a loaded one would add a browser history entry
  const heroFrame = (slot: HTMLElement, o: { slug: string; name: string; tall: boolean; off?: boolean }) => {
    const frame = document.createElement('iframe');
    frame.title = o.name;
    frame.setAttribute('scrolling', 'no');
    frame.src = `/lab/templates/${o.slug}.html${o.off ? '?before' : ''}`;
    frame.addEventListener('load', () => {
      frame.contentWindow?.addEventListener('keydown', (e) => e.key === 'Escape' && !document.fullscreenElement && up());
    });
    slot.classList.toggle('lb-frame--tall', o.tall);
    slot.dataset.width = o.tall ? '1000' : '1920';
    slot.replaceChildren(frame);
    slot.style.setProperty('--k', String(slot.clientWidth / Number(slot.dataset.width)));
  };
  const loadFrame = (d: HTMLDialogElement, li: HTMLElement, off: boolean) => {
    const slot = d.querySelector<HTMLElement>('[data-lb-detail] [data-slot]')!;
    heroFrame(slot, { slug: li.dataset.lbItem!, name: `${li.dataset.name} hero`, tall: !!li.dataset.tall, off });
    const toggle = d.querySelector<HTMLButtonElement>('[data-lb-effect]')!;
    toggle.hidden = !!li.dataset.still;
    toggle.dataset.off = off ? '1' : '';
    toggle.textContent = off ? 'Turn effect on' : 'Turn effect off';
  };

  // The tool's own page, without the site header (html.is-embed in BaseLayout). It stays
  // loaded when the visitor steps out, so an open file isn't lost; another tool replaces it.
  const loadTool = (d: HTMLDialogElement, id: string, name: string) => {
    const slot = d.querySelector<HTMLElement>('[data-lb-detail] [data-slot]')!;
    if (slot.dataset.tool === id) return;
    slot.dataset.tool = id;
    const frame = document.createElement('iframe');
    frame.title = name;
    frame.src = `/tools/${id}/`;
    frame.addEventListener('load', () => {
      // A link from one tool to another opens that tool in the modal
      frame.contentDocument?.addEventListener('click', (e) => {
        const to = (e.target as Element).closest?.('a[href^="/tools/"]')?.getAttribute('href')?.split('/')[2];
        if (!to) return;
        e.preventDefault();
        e.stopPropagation();
        swap(`tools/${to}`);
      }, true);
    });
    slot.replaceChildren(frame);
  };

  const showDetail = (d: HTMLDialogElement, id: string) => {
    const detail = d.querySelector<HTMLElement>('[data-lb-detail]');
    if (!detail) return;
    const list = d.querySelector<HTMLElement>('[data-lb-list]')!;
    const li = id ? find(list, 'data-lb-item', id) : null;
    const was = detail.dataset.item ?? '';
    if ((li ? id : '') === was) return;
    const h = d.querySelector<HTMLElement>('[data-lb-h]')!, p = d.querySelector<HTMLElement>('[data-lb-p]')!;
    if (!was) {
      list.dataset.top = String(list.scrollTop);
      h.dataset.list ??= h.textContent!;
      p.dataset.list ??= p.textContent!;
    }
    detail.dataset.item = li ? id : '';
    detail.hidden = !li;
    list.hidden = !!li;
    d.querySelector<HTMLElement>('[data-lb-back]')!.hidden = !li;
    d.querySelectorAll<HTMLElement>('[data-lb-pills], [data-lb-search]').forEach((n) => (n.hidden = !!li));
    h.textContent = li ? li.dataset.name! : h.dataset.list!;
    p.textContent = li ? li.dataset.kind! : p.dataset.list!;

    if (!li) {
      giveBack();
      if (d.dataset.lbModal === 'templates') detail.querySelector('iframe')?.remove();
      detail.querySelectorAll<HTMLElement>('[data-skill]').forEach((a) => (a.hidden = true));
      list.scrollTop = Number(list.dataset.top);
      find(list, 'data-lb-item', was)?.querySelector<HTMLElement>('.lb-open')?.focus({ preventScroll: true });
      return;
    }
    detail.scrollTop = 0;
    d.querySelector<HTMLElement>('[data-lb-back]')!.focus({ preventScroll: true });
    if (d.dataset.lbModal === 'tools') return loadTool(d, id, li.dataset.name!);
    if (d.dataset.lbModal === 'skills') {
      detail.querySelectorAll<HTMLElement>('[data-skill]').forEach((a) => (a.hidden = a.dataset.skill !== id));
      const frame = detail.querySelector<HTMLIFrameElement>(`[data-skill="${id}"] iframe[data-src]`);
      if (frame) {
        frame.src = frame.dataset.src!;
        frame.removeAttribute('data-src');
      }
      return;
    }
    part(detail, 'text').textContent = li.dataset.text!;
    const copy = part(detail, 'copy'), text = part(detail, 'prompt');
    if (d.dataset.lbModal === 'effects') {
      borrow(id, detail.querySelector<HTMLElement>('[data-slot]')!);
      setCopy(copy, `prompt:${id}`);
      setCopy(part(detail, 'code'), `code:${id}`);
      text.textContent = data[id].prompt;
    } else {
      loadFrame(d, li, false);
      setCopy(copy, `prompt:hero-${id}`);
      part<HTMLAnchorElement>(detail, 'file').href = `/lab/download/${id}.zip`;
      text.textContent = data[`hero-${id}`].prompt;
    }
  };

  const showPrompt = (d: HTMLDialogElement, id: string, reveal = true) => {
    const box = d.querySelector<HTMLElement>('[data-lb-preview]');
    if (!box) return;
    const linked = id ? find(d, 'data-prompt-id', id) : null;
    const row = linked ?? d.querySelector<HTMLElement>('[data-prompt-id]')!;
    const key = row.dataset.promptId!;
    if (linked && reveal) row.scrollIntoView({ block: 'nearest' });
    if (box.dataset.shown === key) return;
    box.dataset.shown = key;
    d.querySelectorAll('.lb-row[aria-current]').forEach((r) => r.removeAttribute('aria-current'));
    row.setAttribute('aria-current', 'true');
    const slot = box.querySelector<HTMLElement>('[data-slot]')!;
    if (row.dataset.hero) {
      giveBack();
      const frame = document.createElement('div');
      frame.className = 'lb-frame';
      slot.replaceChildren(frame);
      heroFrame(frame, { slug: row.dataset.hero, name: row.dataset.name!, tall: !!row.dataset.tall });
      frames.observe(frame);
    } else borrow(key, slot);
    part(box, 'name').textContent = row.dataset.name!;
    part(box, 'kind').textContent = row.dataset.kind!;
    const text = data[key].prompt;
    part(box, 'prompt').textContent = text;
    part(box, 'prompt').scrollTop = 0;
    setCopy(part(box, 'copy'), 'text:', text);
  };

  let opener: HTMLElement | null = null;
  const show = (dialog: HTMLDialogElement) => {
    if (dialog.open) return;
    opener = cards.find((c) => c.dataset.lbOpen === dialog.dataset.lbModal) ?? null;
    dialog.querySelectorAll<HTMLIFrameElement>('[data-lb-list] iframe[data-src]').forEach((f) => {
      f.src = f.dataset.src!;
      f.removeAttribute('data-src');
    });
    cards.forEach((c) => c.querySelector('[data-ul-card]')?.removeAttribute('data-run'));
    dialog.showModal();
    dialog.focus({ preventScroll: true }); // not the search field: phones would open the keyboard
    root.style.overflow = 'hidden';
    if (!still && opener) {
      const a = opener.getBoundingClientRect(), b = dialog.getBoundingClientRect();
      dialog.animate(
        [
          { transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width}, ${a.height / b.height})`, opacity: 0.3 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' },
      );
    }
  };

  // ---- the hash is the state ----
  const clean = () => `${location.pathname}${location.search}`;
  const depth = () => Number(history.state?.lb ?? 0);
  const route = () => {
    let [cat, item = ''] = location.hash.slice(1).split('/');
    if (cat === 'reels') cat = 'maker'; // the reels moved into the showreel maker
    return { dialog: dialogs.find((d) => d.dataset.lbModal === cat) ?? null, item };
  };
  const render = () => {
    const { dialog, item } = route();
    dialogs.forEach((d) => d !== dialog && d.open && d.close());
    if (!dialog) return;
    show(dialog);
    showDetail(dialog, item);
    showPrompt(dialog, item);
  };
  const go = (path: string) => {
    history.pushState({ lb: depth() + 1 }, '', `${clean()}#${path}`);
    render();
  };
  const swap = (path: string) => {
    history.replaceState({ lb: depth() }, '', path ? `${clean()}#${path}` : clean());
    render();
  };
  /** One level out: item → list → page */
  const up = () => {
    if (depth() > 0) return history.back();
    const { dialog } = route();
    const inItem = !!dialog?.querySelector<HTMLElement>('[data-lb-detail]')?.dataset.item;
    swap(inItem ? dialog!.dataset.lbModal! : '');
  };
  /** Straight back to the page */
  const leave = () => (depth() > 0 ? history.go(-depth()) : swap(''));

  cards.forEach((c) => c.addEventListener('click', () => go(c.dataset.lbOpen!)));
  dialogs.forEach((d) => {
    const id = d.dataset.lbModal!;
    const search = d.querySelector<HTMLInputElement>('[data-lb-search]');
    d.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t === d || t.closest('[data-lb-close]')) return leave();
      if (t.closest('[data-lb-back]')) return up();
      const pick = t.closest<HTMLElement>('.lb-pick');
      if (pick) return swap(`${id}/${pick.closest<HTMLElement>('[data-prompt-id]')!.dataset.promptId}`);
      const li = t.closest<HTMLElement>('[data-lb-item]');
      if (li && !t.closest('.lb-actions')) {
        e.preventDefault();
        return go(`${id}/${li.dataset.lbItem}`);
      }
      const current = d.querySelector<HTMLElement>('[data-lb-detail]')?.dataset.item;
      const item = current ? find(d, 'data-lb-item', current) : null;
      const toggle = d.querySelector<HTMLButtonElement>('[data-lb-effect]');
      if (!item || !toggle) return;
      if (t.closest('[data-lb-effect]')) loadFrame(d, item, !toggle.dataset.off);
      if (t.closest('[data-lb-replay]')) loadFrame(d, item, !!toggle.dataset.off);
      if (t.closest('[data-lb-full]')) {
        const frame = d.querySelector<HTMLIFrameElement>('[data-lb-detail] iframe')!;
        // iPhone Safari has no element full screen
        if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
        else window.open(frame.src, '_blank', 'noopener');
      }
    });
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (e.target === search && search!.value) {
        search!.value = '';
        filter(d);
      } else up();
    });
    // Android's back gesture arrives as cancel
    d.addEventListener('cancel', (e) => {
      if (e.target !== d) return;
      e.preventDefault();
      up();
    });
    d.addEventListener('close', () => {
      showDetail(d, '');
      giveBack();
      const preview = d.querySelector<HTMLElement>('[data-lb-preview]');
      if (preview) {
        delete preview.dataset.shown;
        preview.querySelector('[data-slot]')!.replaceChildren();
      }
      root.style.overflow = '';
      d.querySelectorAll('video').forEach((v) => v.pause());
      // Re-observe so the card previews start again
      el.querySelectorAll<HTMLElement>('.lb-grid [data-ul-card]').forEach((c) => {
        io.unobserve(c);
        io.observe(c);
      });
      opener?.focus({ preventScroll: true });
      if (route().dialog === d) leave(); // closed by the browser, not by us
    });
  });
  // Prompts: pointing at a row (or tabbing to it) previews it. The short wait means
  // crossing other rows on the way to the preview doesn't change it.
  const prompts = dialogs.find((d) => d.dataset.lbModal === 'prompts')!;
  let hover = 0;
  const peek = (e: Event) => {
    clearTimeout(hover);
    const row = (e.target as HTMLElement).closest<HTMLElement>('[data-prompt-id]');
    if (row) hover = window.setTimeout(() => prompts.open && showPrompt(prompts, row.dataset.promptId!, false), 90);
  };
  prompts.addEventListener('pointerover', (e) => e.pointerType === 'mouse' && peek(e));
  prompts.addEventListener('focusin', (e) => (e.target as HTMLElement).matches(':focus-visible') && peek(e));

  // Logo animation: the picked style plays in the same player
  const logo = el.querySelector<HTMLVideoElement>('[data-lb-logo]')!;
  const styles = [...el.querySelectorAll<HTMLButtonElement>('[data-logo-style]')];
  styles.forEach((b) =>
    b.addEventListener('click', () => {
      styles.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      logo.src = `/lab/logo/${b.dataset.logoStyle}.mp4`;
      logo.play().catch(() => {});
    }),
  );

  addEventListener('popstate', render);
  // Arriving on a deep link: put the levels above it into the history first
  const start = route();
  if (start.dialog && history.state?.lb == null) {
    const hash = location.hash.slice(1), cat = start.dialog.dataset.lbModal!;
    history.replaceState({ lb: 0 }, '', clean());
    const levels = cat !== 'prompts' && start.item ? [cat, hash] : [hash];
    levels.forEach((l, i) => history.pushState({ lb: i + 1 }, '', `${clean()}#${l}`));
  }
  render();

  // ---- copy buttons ----
  el.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
    if (!b || b.dataset.busy) return;
    const [kind, id] = b.dataset.copy!.split(':');
    if (kind === 'code' && account && !account.ready()) return;
    const label = b.textContent;
    b.dataset.busy = '1';
    try {
      const text = kind === 'text' ? b.dataset.text! : kind === 'code' && account ? (await auth.effectCode())[id] : data[id][kind as 'prompt' | 'code'];
      if (!text) throw new Error('nothing to copy');
      await navigator.clipboard.writeText(text);
      b.textContent = 'Copied ✓';
    } catch {
      b.textContent = 'Copy failed';
      if (kind === 'code') account?.ready(); // the sign-in ended: ask again
    }
    setTimeout(() => {
      b.textContent = label;
      delete b.dataset.busy;
    }, 1400);
  });

  // ---- search and category pills ----
  function filter(d: HTMLElement) {
    const q = d.querySelector<HTMLInputElement>('[data-lb-search]')?.value.trim().toLowerCase() ?? '';
    const cat = d.querySelector<HTMLElement>('[data-lb-pills] [aria-pressed="true"]')?.dataset.cat ?? '';
    let shown = 0;
    d.querySelectorAll<HTMLElement>('[data-search]').forEach((item) => {
      item.hidden = !((!q || item.dataset.search!.includes(q)) && (!cat || item.dataset.kind === cat));
      if (!item.hidden) shown++;
    });
    d.querySelector<HTMLElement>('[data-lb-empty]')!.hidden = shown > 0;
    d.querySelector<HTMLElement>('[data-lb-list]')!.scrollTop = 0;
    // Prompts: keep the preview on something that is still in the list
    const first = d.querySelector<HTMLElement>('[data-prompt-id]:not([hidden])');
    if (first && !d.querySelector('[data-prompt-id][aria-current]:not([hidden])')) showPrompt(d as HTMLDialogElement, first.dataset.promptId!, false);
  }
  el.querySelectorAll<HTMLInputElement>('[data-lb-search]').forEach((input) =>
    input.addEventListener('input', () => filter(input.closest('dialog')!)),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-lb-pills] button').forEach((pill) =>
    pill.addEventListener('click', () => {
      pill.parentElement!.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === pill)));
      filter(pill.closest('dialog')!);
      pill.scrollIntoView({ block: 'nearest', inline: 'center' });
    }),
  );

  // ---- desktop: the cards run sideways (wheel, mouse drag, arrow keys, buttons) ----
  const track = el.querySelector<HTMLElement>('[data-lb-track]')!;
  const prev = el.querySelector<HTMLButtonElement>('[data-lb-prev]')!, next = el.querySelector<HTMLButtonElement>('[data-lb-next]')!;
  const end = () => track.scrollWidth - track.clientWidth;
  let to = 0, at = 0, raf = 0, last = 0;
  const step = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    at += (to - at) * (1 - Math.exp(-dt * 11));
    const done = Math.abs(to - at) < 0.5;
    if (done) at = to;
    track.scrollLeft = at;
    raf = done ? 0 : requestAnimationFrame(step);
  };
  const slide = (x: number) => {
    if (!raf) at = track.scrollLeft;
    to = Math.max(0, Math.min(end(), x));
    if (still) track.scrollLeft = to;
    else if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }
  };
  const goal = () => (raf ? to : track.scrollLeft);
  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const marks = () => {
    prev.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft > end() - 2;
  };
  track.addEventListener('scroll', marks, { passive: true });
  new ResizeObserver(marks).observe(track);
  prev.addEventListener('click', () => slide(goal() - track.clientWidth * 0.7));
  next.addEventListener('click', () => slide(goal() + track.clientWidth * 0.7));
  el.addEventListener(
    'wheel',
    (e) => {
      // Sideways trackpad swipes and pinch zoom stay native; at either end the page may scroll
      if (e.ctrlKey || end() < 2 || el.querySelector('dialog[open]') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const x = goal() + e.deltaY * (e.deltaMode === 1 ? 32 : 1) * 1.4;
      if ((x < 0 && goal() <= 0) || (x > end() && goal() >= end() - 1)) return;
      e.preventDefault();
      slide(x);
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || end() < 2 || el.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') slide(goal() + 320);
    else if (e.key === 'ArrowLeft') slide(goal() - 320);
    else return;
    e.preventDefault();
  });
  let drag: { x: number; left: number; moved: boolean; v: number; px: number; t: number } | null = null;
  track.addEventListener('dragstart', (e) => e.preventDefault());
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button || end() < 2) return;
    halt();
    drag = { x: e.clientX, left: track.scrollLeft, moved: false, v: 0, px: e.clientX, t: performance.now() };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    drag.moved = true;
    track.classList.add('is-dragging');
    const now = performance.now();
    drag.v = (e.clientX - drag.px) / Math.max(8, now - drag.t);
    drag.px = e.clientX;
    drag.t = now;
    track.scrollLeft = drag.left - dx;
  });
  const drop = () => {
    if (drag?.moved) {
      // The click that ends a drag must not open a card
      const eat = (e: Event) => e.stopPropagation();
      addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', eat, { capture: true }), 60);
      if (performance.now() - drag.t < 60) slide(track.scrollLeft - Math.max(-1.6, Math.min(1.6, drag.v)) * 260);
      track.classList.remove('is-dragging');
    }
    drag = null;
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  // ---- cursor light (used by the dark skin) and folder tilt ----
  cards.forEach((c) =>
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', `${e.clientX - r.left}px`);
      c.style.setProperty('--y', `${e.clientY - r.top}px`);
    }),
  );
}
