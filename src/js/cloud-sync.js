// Cloud Sync — offline-first የንባብ ሂደት፣ መጽሐፍ ምልክቶች እና የፈተና ውጤቶች።
// መርህ፦ መጀመሪያ በአካባቢ (localStorage) ይቀመጣል፤ ከዚያ ወደ online sync queue ይገባል።
// መስመር ላይ ሲመለሱ ወይም ተጠቃሚ ሲገባ መገና поворот ይፍጠናል (flush)።
// Firestore ቦታ፦ users/{uid} — readingProgress, bookmarks, quizResults, updatedAt።

import { FIREBASE_SDK, firebaseConfig, isFirebaseConfigured } from './firebase-config.js';

export const LIBRARY_KEY = 'makan-zuhur:library:v1';
export const QUEUE_KEY = 'makan-zuhur:sync-queue:v1';

let currentUser = null;
let flushing = false;

function nowIso() { return new Date().toISOString(); }

export function emptyLibrary() {
  return { bookmarks: [], progress: {}, quizResults: {}, updatedAt: nowIso() };
}

export function getLibrary() {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return emptyLibrary();
    const parsed = JSON.parse(raw);
    return { ...emptyLibrary(), ...parsed };
  } catch {
    return emptyLibrary();
  }
}

function saveLibrary(lib) {
  lib.updatedAt = nowIso();
  try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(lib)); } catch { /* ማከማቻ የተቋረጠ */ }
  return lib;
}

export function getQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveQueue(queue) {
  try { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); } catch { /* ignore */ }
  emitSyncState();
  return queue;
}

function isOnline() {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

export function emitSyncState() {
  const detail = { pending: getQueue().length, online: isOnline(), user: currentUser ? currentUser.email : null };
  try {
    const CE = (typeof window !== 'undefined' && window.CustomEvent) || CustomEvent;
    window.dispatchEvent(new CE('makan:sync', { detail }));
  } catch { /* jsdom ላይም ይሰራል; ካልሆነም ጸጥ ያል */ }
}

function enqueue(type, payload) {
  const queue = getQueue();
  queue.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, type, payload, at: nowIso() });
  saveQueue(queue);
  flushQueue();
  return queue.length;
}

export function setSyncUser(user) {
  currentUser = user;
  emitSyncState();
  if (user) flushQueue();
}

export function getSyncUser() { return currentUser; }

/* ------------------------------------------------------------------ */
/* የንባብ ሂደት                                                          */
/* ------------------------------------------------------------------ */

export function isBookmarked(id) {
  return getLibrary().bookmarks.some((b) => b.id === id);
}

export function toggleBookmark(item) {
  const lib = getLibrary();
  const idx = lib.bookmarks.findIndex((b) => b.id === item.id);
  let active;
  if (idx >= 0) {
    lib.bookmarks.splice(idx, 1);
    active = false;
  } else {
    lib.bookmarks.unshift({ ...item, at: nowIso() });
    active = true;
  }
  saveLibrary(lib);
  enqueue('bookmark', { id: item.id, active, item: active ? item : undefined });
  return { active, library: lib };
}

export function markVisited(slug, sectionId, totalSections) {
  const lib = getLibrary();
  const prev = lib.progress[slug] || { percent: 0, visited: [], updatedAt: '' };
  const visited = [...new Set([...(prev.visited || []), sectionId])];
  const total = Math.max(1, Number(totalSections) || visited.length);
  const percent = Math.round((visited.length / total) * 100);
  const entry = { percent: Math.min(100, percent), visited, updatedAt: nowIso() };
  lib.progress[slug] = entry;
  saveLibrary(lib);
  if (entry.percent !== prev.percent || visited.length !== (prev.visited || []).length) {
    enqueue('progress', { slug, entry });
  }
  return entry;
}

/* ------------------------------------------------------------------ */
/* የፈተና ውጤቶች                                                        */
/* ------------------------------------------------------------------ */

export function recordQuizResult(slug, score, total) {
  const lib = getLibrary();
  const prev = lib.quizResults[slug] || null;
  const entry = {
    score: Number(score) || 0,
    total: Number(total) || 0,
    best: Math.max(prev ? Number(prev.best || 0) : 0, Number(score) || 0),
    at: nowIso(),
  };
  lib.quizResults[slug] = entry;
  saveLibrary(lib);
  enqueue('quiz', { slug, entry });
  return entry;
}

/* ------------------------------------------------------------------ */
/* ማዋሃድ (merge) — ደመና ከአካባቢ ጋር                                    */
/* ------------------------------------------------------------------ */

export function mergeLibraries(local, cloud) {
  const base = emptyLibrary();
  const a = { ...base, ...(local || {}) };
  const b = { ...base, ...(cloud || {}) };
  const byId = new Map();
  [...(b.bookmarks || []), ...(a.bookmarks || [])].forEach((bm) => {
    if (bm && bm.id) byId.set(bm.id, bm);
  });
  const progress = {};
  const slugs = new Set([...Object.keys(a.progress || {}), ...Object.keys(b.progress || {})]);
  slugs.forEach((slug) => {
    const pa = a.progress[slug];
    const pb = b.progress[slug];
    if (!pa) { progress[slug] = pb; return; }
    if (!pb) { progress[slug] = pa; return; }
    const visited = [...new Set([...(pb.visited || []), ...(pa.visited || [])])];
    progress[slug] = {
      visited,
      // percent ሁልጊዜ ከሁለቱ ውስጥ ከፍ ያለው ይወሰዳል
      percent: Math.max(Number(pa.percent || 0), Number(pb.percent || 0)),
      updatedAt: (pa.updatedAt || '') > (pb.updatedAt || '') ? pa.updatedAt : pb.updatedAt,
    };
  });
  const quizResults = {};
  const qSlugs = new Set([...Object.keys(a.quizResults || {}), ...Object.keys(b.quizResults || {})]);
  qSlugs.forEach((slug) => {
    const qa = a.quizResults[slug];
    const qb = b.quizResults[slug];
    if (!qa) { quizResults[slug] = qb; return; }
    if (!qb) { quizResults[slug] = qa; return; }
    quizResults[slug] = {
      score: qa.at > qb.at ? qa.score : qb.score,
      total: qa.at > qb.at ? qa.total : qb.total,
      best: Math.max(Number(qa.best || 0), Number(qb.best || 0)),
      at: qa.at > qb.at ? qa.at : qb.at,
    };
  });
  return { bookmarks: [...byId.values()], progress, quizResults, updatedAt: nowIso() };
}

/* ------------------------------------------------------------------ */
/* Firestore ግንኙነት                                                   */
/* ------------------------------------------------------------------ */

let firestoreApi = null;

async function loadFirestore() {
  if (firestoreApi) return firestoreApi;
  const appMod = await import(`${FIREBASE_SDK}/firebase-app.js`);
  const fsMod = await import(`${FIREBASE_SDK}/firebase-firestore.js`);
  const app = appMod.initializeApp(firebaseConfig);
  const db = fsMod.getFirestore(app);
  try {
    await fsMod.enableIndexedDbPersistence(db);
  } catch {
    // በሌላ tab ወይም ያልተደገፈ አሳሽ ውስጥ — offline persistence አለመኖር ጉዳት የለውም
  }
  firestoreApi = { db, sdk: fsMod };
  return firestoreApi;
}

function pendingDoc(queue) {
  const lib = getLibrary();
  return {
    bookmarks: lib.bookmarks,
    readingProgress: lib.progress,
    quizResults: lib.quizResults,
    updatedAt: nowIso(),
  };
}

export async function flushQueue() {
  if (flushing) return getQueue().length;
  if (!currentUser || !isFirebaseConfigured || !isOnline()) {
    emitSyncState();
    return getQueue().length;
  }
  const queue = getQueue();
  if (!queue.length) { emitSyncState(); return 0; }
  flushing = true;
  try {
    const { db, sdk } = await loadFirestore();
    const ref = sdk.doc(db, 'users', currentUser.uid);
    await sdk.setDoc(ref, pendingDoc(queue), { merge: true });
    saveQueue([]);
    return 0;
  } catch (err) {
    console.warn('የደመና ማመሳሰል አልተሳካም፤ Queue ተጠብቆአል።', err);
    emitSyncState();
    return queue.length;
  } finally {
    flushing = false;
  }
}

export async function pullCloud() {
  if (!currentUser || !isFirebaseConfigured || !isOnline()) return getLibrary();
  try {
    const { db, sdk } = await loadFirestore();
    const snap = await sdk.getDoc(sdk.doc(db, 'users', currentUser.uid));
    if (!snap.exists()) return getLibrary();
    const data = snap.data() || {};
    const cloud = {
      bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
      progress: data.readingProgress || {},
      quizResults: data.quizResults || {},
      updatedAt: data.updatedAt || '',
    };
    const merged = mergeLibraries(getLibrary(), cloud);
    saveLibrary(merged);
    emitSyncState();
    return merged;
  } catch (err) {
    console.warn('ከደመና መውሰድ አልተሳካም።', err);
    return getLibrary();
  }
}

export function pendingCount() {
  return getQueue().length;
}
