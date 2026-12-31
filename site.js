// Light or dark, the arrow back to the top, the note shown when the app file is asked for,
// and the section the menu is on. The page reads and works without any of it.
(() => {
  'use strict';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);

  const theme = document.querySelector('.theme');
  const paint = () => {
    const dark = isDark();
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = dark ? '#000000' : '#ffffff'; });
    if (!theme) return;
    theme.setAttribute('aria-label', dark ? theme.dataset.light : theme.dataset.dark);
    theme.title = theme.getAttribute('aria-label');
  };
  if (theme) {
    theme.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      // Back to what the system asks for: forget the choice, so the site follows the system again.
      const own = next !== (system.matches ? 'dark' : 'light');
      if (own) root.dataset.theme = next; else delete root.dataset.theme;
      try {
        if (own) localStorage.setItem('theme', next); else localStorage.removeItem('theme');
      } catch (e) { /* private windows may refuse: the choice then lasts for this page */ }
      paint();
    });
  }
  system.addEventListener('change', paint);
  paint();

  const up = document.querySelector('.up');
  if (up) {
    const done = up.querySelector('.done');
    let waiting = false;
    const moved = () => {
      waiting = false;
      const room = root.scrollHeight - innerHeight;
      up.classList.toggle('on', scrollY > 500);
      done.setAttribute('stroke-dashoffset', String(100 - (room > 0 ? Math.min(100, (scrollY / room) * 100) : 0)));
    };
    addEventListener('scroll', () => {
      if (!waiting) { waiting = true; requestAnimationFrame(moved); }
    }, { passive: true });
    up.addEventListener('click', () => scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }));
    // In the next frame, when the page is laid out anyway: reading its height now would force a layout.
    requestAnimationFrame(moved);
  }

  const note = document.querySelector('.toast');
  if (note) {
    let timer = 0;
    const hide = () => { note.hidden = true; clearTimeout(timer); };
    document.addEventListener('click', e => {
      if (e.target.closest('a[data-apk]')) {
        note.hidden = false;
        clearTimeout(timer);
        timer = setTimeout(hide, 15000);
      } else if (e.target.closest('.toast a, .toast button')) {
        hide();
      }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  }

  const menu = [...document.querySelectorAll('.links a, .subnav a')];
  if (menu.length && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const here = entry.target.id ? `#${entry.target.id}` : '';
        for (const link of menu) {
          if (link.hash === here) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
      }
    }, { rootMargin: '-45% 0px -54% 0px' });
    document.querySelectorAll('main > section').forEach(s => seen.observe(s));
  }
})();
