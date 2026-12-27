// የቀን / ሌሊት ገጽታ — localStorage + ሲስተም ምርጫ

const KEY = 'makan-zuhur-theme';

function detect() {
  const saved = localStorage.getItem(KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  const prefers = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefers ? 'dark' : 'light';
}

export function initTheme() {
  const theme = detect();
  document.documentElement.setAttribute('data-theme', theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0e1211' : '#0f766e');

  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(KEY, next);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#0e1211' : '#0f766e');
  });
}
