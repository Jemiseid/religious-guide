// Firebase ውቅር — ቁልፎቹ ከ .env.example ይወሰዳሉ (እውነተኛ እሴት በ git አይቀመጥም)።
// ይህ ፕሮጀክት በ build ያለ static ጣቢያ ስለሆነ እሴቶቹ በ window.__FIREBASE_CONFIG__
// በኩል ይገባሉ፤ በ Vercel ላይ ከፈለጉ በ index.html ውስጥ ከሚገኘው ስክሪፕት ያስቀምጧቸው።
// ውቅሩ ካልተሟላ መተግበሪያው እንደ «እንግዳ» (local-only) ይሰራል — የይዘቱን ያህል አይጨናነቅም።

const injected = (typeof window !== 'undefined' && window.__FIREBASE_CONFIG__) || {};

export const firebaseConfig = {
  apiKey: injected.apiKey || '',
  authDomain: injected.authDomain || '',
  projectId: injected.projectId || '',
  storageBucket: injected.storageBucket || '',
  messagingSenderId: injected.messagingSenderId || '',
  appId: injected.appId || '',
};

const PLACEHOLDER = /^(YOUR_|$\s*$|undefined|null)/i;

export const isFirebaseConfigured = ['apiKey', 'authDomain', 'projectId', 'appId'].every((k) => {
  const v = firebaseConfig[k];
  return Boolean(v) && !PLACEHOLDER.test(String(v).trim());
});

// የ Firebase ES ሞጁሎች — በዝግጁ (dynamic) ይጫናሉ፤ ያልተዋቀረ ከሆነ አውታረ መረብ አይጠራም።
export const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/10.12.5';
