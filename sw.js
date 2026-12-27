/* መካነ ዙሁር — Service Worker (Offline-First PWA)
   የሥራ ቅልጥፍና (app shell) + የጥናት ይዘት ሁሉ + የአማርኛና የዓረብኛ ቅርጸ-ቁምፊዎች
   ኤሌክትሮኒክስ ላይ cache ይደረጉ ኔትወርክ በማይገኝበትም እንዲከፈቱ። */
const CACHE_VERSION = 'makan-zuhur-v3';
const STATIC_CACHE = CACHE_VERSION + '-static';
const FONT_CACHE = CACHE_VERSION + '-fonts';

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/favicon.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'src/css/styles.css',
  'src/js/app.js',
  'src/js/router.js',
  'src/js/theme.js',
  'src/js/progress.js',
  'src/js/firebase-config.js',
  'src/js/auth.js',
  'src/js/cloud-sync.js',
  'src/js/auth-ui.js',
  'src/js/pwa.js',
  'data/site.json',
  'data/neville-goddard.json',
  'data/abdul-qadir-jilani.json',
  'data/ibn-arabi.json',
  'data/synthesis.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch((err) => console.warn('App shell መጫን አልተሳካም', err))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== FONT_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function isFirebaseApi(url) {
  const host = url.hostname;
  return (
    host.includes('identitytoolkit.googleapis.com') ||
    host.includes('firestore.googleapis.com') ||
    host.includes('securetoken.googleapis.com') ||
    host.includes('firebase') ||
    host === 'firebasedatabase.googleapis.com'
  );
}

function isFontRequest(url) {
  return url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone());
  return response;
}

async function navigationFallback(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(STATIC_CACHE);
    const shell = await cache.match('index.html');
    if (shell) return shell;
    return new Response('በመስመር ውጭ — ገጹ አልተገኘም።', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Firebase Auth/Firestore ጥሪዎች ፈጽሞ አይቀመጡም
  if (isFirebaseApi(url)) return;

  // የአማርኛና የዓረብኛ ቅርጸ-ቁምፊዎች (Google Fonts) — offline እንዲሰሩ cache
  if (isFontRequest(url)) {
    event.respondWith(staleWhileRevalidate(request, FONT_CACHE));
    return;
  }

  // የራስ ጣቢያ ጥያቄዎች ብቻ
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigationFallback(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});
