// The old Theme button in src/scripts/reels-fx.ts (inside mountReelsFx)
  // Background switch: Cutting mat, Paper, Night, PS2, Vox
  const looks = ['mat', 'paper', 'night', 'ps2', 'vox'];
  page.querySelectorAll<HTMLElement>('[data-look]').forEach((button) => button.addEventListener('click', (e) => {
    const next = looks[(looks.indexOf(root.dataset.rpLook ?? 'mat') + 1) % looks.length];
    const set = () => {
      root.dataset.rpLook = next;
      try { localStorage.setItem('reels-look', next); } catch {}
    };
    if (!document.startViewTransition || still.matches) return set();
    const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('rp-wipe');
    const t = document.startViewTransition(set);
    t.ready.then(() =>
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: fx.wipe, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }),
    ).catch(() => {});
    t.finished.finally(() => root.classList.remove('rp-wipe'));
  }));

