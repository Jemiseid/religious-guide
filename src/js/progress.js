// የሂደት ማሳያ — የማንበብ መጠን ባር + የምዕራፍ አሳሳቢ

export function initProgress() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    bar.style.width = `${pct}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

export function setProgress(pct) {
  const bar = document.getElementById('progress-bar');
  if (bar) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
}

export function highlightNav(route) {
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
}

export function toggleMobileNav(force) {
  const nav = document.getElementById('main-nav');
  const btn = document.getElementById('nav-toggle');
  if (!nav || !btn) return;
  const open = typeof force === 'boolean' ? force : !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
}
