// PWA — Service Worker ምዝገባ + የመስመር ሁኔታ ምልክት (Offline Mode)።
import { pendingCount } from './cloud-sync.js';

export function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  if (!/^https?:$/.test(window.location.protocol)) return null;
  return navigator.serviceWorker
    .register('sw.js')
    .then((reg) => {
      // አዲስ ስሪት ሲገኝ ወዲያውኑ ተግባራዊ እንዲሆን እንጠይቃለን
      if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            installing.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
      return reg;
    })
    .catch((err) => {
      console.warn('Service Worker መመዝገብ አልተሳካም።', err);
      return null;
    });
}

export function isOnlineNow() {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

// #offline-badge ን ያዘምናል — በመስመር ውጭ ጊዜ ብቻ በእውነቱ ይታያል፤ በመስመር ላይ
// በመጠባበቅ ላይ ያሉ ለውጦች ካሉበት ይታያል። ሁለቱም ካልኖሩ ጸጥ ይላል።
export function updateOfflineBadge(pending) {
  const badge = document.getElementById('offline-badge');
  if (!badge) return;
  const count = typeof pending === 'number' ? pending : pendingCount();
  const online = isOnlineNow();
  badge.dataset.state = !online ? 'offline' : count > 0 ? 'pending' : 'online';
  badge.hidden = online && count === 0;
  if (!online) {
    badge.textContent = count > 0
      ? `በመስመር ውጭ · ${count} ለውጥ ማመሳሰል በመጠባበቅ ላይ`
      : 'በመስመር ውጭ — የጥናቱ ይዘት ሁሉ ሙሉ በሙሉ ይከፈታል';
  } else if (count > 0) {
    badge.textContent = `በመስመር ላይ · ${count} ለውጥ ወደ ደመና በመላክ ላይ`;
  } else {
    badge.textContent = 'በመስመር ላይ · ሁሉም ተመሳስሏል';
  }
}

export function initPwa() {
  registerServiceWorker();
  updateOfflineBadge();
  window.addEventListener('online', () => updateOfflineBadge());
  window.addEventListener('offline', () => updateOfflineBadge());
  window.addEventListener('makan:sync', (e) => {
    const pending = e && e.detail ? e.detail.pending : undefined;
    updateOfflineBadge(pending);
  });
}
