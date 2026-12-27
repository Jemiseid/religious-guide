// Firebase Auth — Email/Password Sign Up, Log In, Logout (እውነተኛ Firebase)።
// የራስ-ሰር localStorage auth በፍጹም የለም፤ የነየም ስርዓት ሁሉ በ Firebase Auth ውስጥ ስለሆነ
// የይለፍ ቃል ፈጽሞ እንኛ ጋር አይቀመጥም። ስህተቶች ሁሉ በአማርኛ ይረጎማሉ።

import { FIREBASE_SDK, firebaseConfig, isFirebaseConfigured } from './firebase-config.js';

const ERROR_MESSAGES_AM = {
  'auth/invalid-email': 'ትክክለኛ የኢሜል አድራሻ ያስገቡ።',
  'auth/email-already-in-use': 'ይህ ኢሜል አስቀድሞ ተመዝግቧል። ወደ መግቢያ ገጽ ይሂዱ ወይም ሌላ ኢሜል ይሞክሩ።',
  'auth/weak-password': 'የይለፍ ቃሉ በጣም ደካማ ነው፤ ቢያንስ 6 ቁምፊዎችን ይጠቀሙ።',
  'auth/user-not-found': 'በዚህ ኢሜል የተመዘገበ መለያ አልተገኘም። መጀመሪያ ይመዝገቡ።',
  'auth/wrong-password': 'የይለፍ ቃሉ ስህት ነው። እንደገና ይሞክሩ።',
  'auth/invalid-credential': 'ኢሜሉ ወይም የይለፍ ቃሉ ስህት ነው። እንደገና ይሞክሩ።',
  'auth/too-many-requests': 'በጣም ብዙ ሙከራዎች ተደርገዋል። ትንሽ ቆይተው እንደገና ይሞክሩ።',
  'auth/network-request-failed': 'የአውታረ መረብ ግንኙነት አልተሳካም። መስመር ላይ መሆንዎን ያረጋግጡ።',
  'auth/operation-not-allowed': 'ይህ የማረጋገጫ ዘዴ በ Firebase ፕሮጀክቱ ውስጥ አልተነቃም። Email/Password ን ይንቁ።',
  'auth/invalid-api-key': 'የ Firebase ውቅሩ ትክክል አይደለም። .env.example ን ይመልከቱ።',
  'auth/user-disabled': 'ይህ መለያ ተቋርጧል። ሌላ መለያ ይሞክሩ ወይም አስተዳዳሪውን ያነጋግሩ።',
};

export function amharicAuthError(err) {
  const code = err && err.code ? String(err.code) : '';
  if (ERROR_MESSAGES_AM[code]) return ERROR_MESSAGES_AM[code];
  if (code === 'makan/not-configured') return 'የመስመር መግቢያ (Firebase) አልተዋቀረም፤ አሁን በአካባቢዎ ብቻ ይንበባል።';
  if (code === 'makan/invalid-email-input') return 'ትክክለኛ የኢሜል አድራሻ ያስገቡ።';
  if (code === 'makan/weak-password-input') return 'የይለፍ ቃሉ ቢያንስ 6 ቁምፊዎች ሊኖረው ይገባል።';
  return 'መግባት ወይም መመዝገብ አልተሳካም። እንደገና ይሞክሩ።';
}

let authApi = null; // { auth, sdk }
let currentUser = null;
const listeners = new Set();

async function loadSdk() {
  if (authApi) return authApi;
  const appMod = await import(`${FIREBASE_SDK}/firebase-app.js`);
  const authMod = await import(`${FIREBASE_SDK}/firebase-auth.js`);
  const app = appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  authApi = { auth, sdk: authMod, app };
  return authApi;
}

function notify() {
  listeners.forEach((fn) => {
    try { fn(currentUser); } catch { /* አስተናጋጅ ስህተት መተግበሪያውን አይያዝም */ }
  });
}

export function getCurrentUser() {
  return currentUser;
}

export function onAuthUser(listener) {
  listeners.add(listener);
  listener(currentUser);
  return () => listeners.delete(listener);
}

function assertLocalInput(email, password) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) {
    const e = new Error(amharicAuthError({ code: 'makan/invalid-email-input' }));
    e.code = 'makan/invalid-email-input';
    throw e;
  }
  if (!password || String(password).length < 6) {
    const e = new Error(amharicAuthError({ code: 'makan/weak-password-input' }));
    e.code = 'makan/weak-password-input';
    throw e;
  }
}

async function requireSdk() {
  if (!isFirebaseConfigured) {
    const e = new Error(amharicAuthError({ code: 'makan/not-configured' }));
    e.code = 'makan/not-configured';
    throw e;
  }
  return loadSdk();
}

// የማሰናጨት ነጥብ — Firebase ካልተዋቀረ ወዲያውኑ «እንግዳ» ብሎ ይመልሳል (አውታረ መረብ የለም)።
export async function initAuth() {
  if (!isFirebaseConfigured) {
    currentUser = null;
    notify();
    return { configured: false, user: null };
  }
  try {
    const { auth, sdk } = await loadSdk();
    sdk.onAuthStateChanged(auth, (user) => {
      currentUser = user ? { uid: user.uid, email: user.email || '' } : null;
      notify();
    });
    return { configured: true, user: currentUser };
  } catch (err) {
    console.warn('Firebase Auth መጀመር አልተሳካም፤ እንግዳ ሁነታ ተዘጋጅቷል።', err);
    currentUser = null;
    notify();
    return { configured: false, user: null };
  }
}

export async function signUp(email, password) {
  assertLocalInput(email, password);
  const { auth, sdk } = await requireSdk();
  const cred = await sdk.createUserWithEmailAndPassword(auth, String(email).trim(), String(password));
  currentUser = { uid: cred.user.uid, email: cred.user.email || String(email).trim() };
  notify();
  return currentUser;
}

export async function logIn(email, password) {
  assertLocalInput(email, password);
  const { auth, sdk } = await requireSdk();
  const cred = await sdk.signInWithEmailAndPassword(auth, String(email).trim(), String(password));
  currentUser = { uid: cred.user.uid, email: cred.user.email || String(email).trim() };
  notify();
  return currentUser;
}

export async function logOut() {
  if (!authApi) { currentUser = null; notify(); return; }
  const { auth, sdk } = authApi;
  await sdk.signOut(auth);
  currentUser = null;
  notify();
}
