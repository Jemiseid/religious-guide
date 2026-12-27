// የማሰሳ መስመር — hash ላይ የተመሰረተ አውድ (SPA routing)

const KNOWN = ['home', 'neville-goddard', 'abdul-qadir-jilani', 'ibn-arabi', 'synthesis', 'method', 'library'];

export function currentRoute() {
  const raw = (location.hash || '#/').replace(/^#\/?/, '').replace(/\/+$/, '');
  const slug = raw.split('?')[0];
  return KNOWN.includes(slug) ? slug : 'home';
}

export function onRoute(handler) {
  window.addEventListener('hashchange', () => handler(currentRoute()));
  window.addEventListener('load', () => handler(currentRoute()));
}

export function navigate(slug) {
  if (location.hash === `#/${slug}`) return;
  location.hash = `#/${slug}`;
}
