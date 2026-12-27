// ማረጋገጫ ስክሪፕት — JSON ፋይሎችን ያረጋግጣል እና JS ፋይሎችን node --check ያሳርጋል።
// ተግባር: node scripts/validate.js

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const dataDir = join(root, 'data');
const srcDir = join(root, 'src');

let errors = 0;
let checked = 0;

function fail(msg) {
  errors += 1;
  console.error(`✗ ${msg}`);
}

function ok(msg) {
  checked += 1;
  console.log(`✓ ${msg}`);
}

const SKIP_DIRS = new Set(['node_modules', '.git', '.vercel', 'dist', 'build']);

function walk(dir) {
  if (!statSync(dir, { throwIfNoEntry: false })) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function readText(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

// 1) JSON ፋይሎች
const jsonFiles = walk(dataDir).filter((f) => extname(f) === '.json');
if (!jsonFiles.length) fail('በ data/ ውስጥ ምንም JSON ፋይል አልተገኘም።');
for (const file of jsonFiles) {
  try {
    const text = readFileSync(file, 'utf8');
    const parsed = JSON.parse(text);
    // የዋና ይዘት ቅምሽ: እያንዳንዱ ሰው ቢያንስ አንድ ጥያቄ→መልስ እና አንድ ፈተና ሊኖረው ይገባል
    if (parsed && Array.isArray(parsed.sections)) {
      const q = parsed.sections.filter((s) => s.heading).length;
      const quiz = Array.isArray(parsed.quiz) ? parsed.quiz.length : 0;
      if (q < 3) fail(`${relative(root, file)}: ቢያንስ 3 ጥያቄ→መልስ ክፍል ይገባዋል (አሁን ${q})`);
      else if (quiz < 5) fail(`${relative(root, file)}: ቢያንስ 5 የፈተና ጥያቄ ይገባዋል (አሁን ${quiz})`);
      else ok(`${relative(root, file)} — ${parsed.sections.length} ክፍል፣ ${quiz} ፈተና`);
    } else {
      ok(`${relative(root, file)} — JSON ተሰርቷል`);
    }
  } catch (err) {
    fail(`${relative(root, file)} — JSON ማረጋገጥ አልተሳካም: ${err.message}`);
  }
}

// 2) JS ፋይሎች — node --check
const jsFiles = walk(srcDir).filter((f) => extname(f) === '.js');
if (!jsFiles.length) fail('በ src/ ውስጥ ምንም JS ፋይል አልተገኘም።');
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    ok(`${relative(root, file)} — node --check አልስልት`);
  } catch (err) {
    fail(`${relative(root, file)} — node --check አልተሳካም: ${String(err.stderr || err.message).trim()}`);
  }
}

// 3) የ Netlify ማሰሻ — በፍጹም መኖር የለበትም
const forbidden = ['netlify.toml', 'netlify'];
const allFiles = walk(root).map((f) => relative(root, f));
const hits = allFiles.filter((f) => forbidden.some((x) => f.toLowerCase() === x || f.toLowerCase().includes('netlify')));
if (hits.length) fail(`የ Netlify ፋይል/ግንኙነት ተገኝቷል: ${hits.join(', ')}`);
else ok('የ Netlify ፋይል ወይም ግንኙነት የለም');

// 4) የ vercel.json ማረጋገጫ
try {
  const vc = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
  if (!vc.rewrites || !vc.rewrites.some((r) => r.destination === '/index.html')) {
    fail('vercel.json: SPA የማስረሻ (rewrite) ማውዳድ አልተገኘም።');
  } else if (!vc.rewrites.some((r) => String(r.source).includes('sw.js'))) {
    fail('vercel.json: rewrite የ sw.js ን ማስቀረቱ (PWA) አልተገኘም።');
  } else ok('vercel.json — SPA rewrite + sw.js ማስቀረት አለ');
} catch (err) {
  fail(`vercel.json — ${err.message}`);
}

// 5) PWA — manifest፣ አይኮኖች፣ Service Worker እና offline የይዘት ሽግግር
try {
  const manifest = JSON.parse(readText('manifest.webmanifest'));
  const iconSrcs = (manifest.icons || []).map((i) => i.src);
  if (!manifest.name || !manifest.start_url || !iconSrcs.length) {
    fail('manifest.webmanifest: name/start_url/icons አንዱ የለም።');
  } else {
    const missingIcons = iconSrcs.filter((src) => !statSync(join(root, src), { throwIfNoEntry: false }));
    if (missingIcons.length) fail(`manifest አይኮኖች የሉም: ${missingIcons.join(', ')}`);
    else ok(`manifest.webmanifest — ${iconSrcs.length} አይኮን፣ display=${manifest.display || '?'}`);
  }
} catch (err) {
  fail(`manifest.webmanifest — ${err.message}`);
}

try {
  const sw = readText('sw.js');
  const needed = ['data/site.json', 'data/neville-goddard.json', 'data/abdul-qadir-jilani.json', 'data/ibn-arabi.json', 'data/synthesis.json', 'fonts.gstatic.com', 'caches.open'];
  const missingSw = needed.filter((n) => !sw.includes(n));
  if (missingSw.length) fail(`sw.js: የሚከተሉት የሉም: ${missingSw.join(', ')}`);
  else ok('sw.js — app shell + የጥናት ይዘት + ቅርጸ-ቁምፊዎች precache/runtime cache አለ');
  execFileSync(process.execPath, ['--check', join(root, 'sw.js')], { stdio: 'pipe' });
  ok('sw.js — node --check አልስልት');
} catch (err) {
  fail(`sw.js — ${String(err.stderr || err.message).trim()}`);
}

try {
  const indexHtml = readText('index.html');
  const checks = ['manifest.webmanifest', 'id="offline-badge"', 'id="auth-modal"', 'data-eye-for="auth-password"'];
  const missingIdx = checks.filter((c) => !indexHtml.includes(c));
  if (missingIdx.length) fail(`index.html: የሚከተሉት የሉም: ${missingIdx.join(', ')}`);
  else ok('index.html — manifest፣ offline ምልክት፣ የማረጋገጫ ቅጽ እና eye toggle አለ');
  const pwaJs = readText('src/js/pwa.js');
  if (!pwaJs.includes('serviceWorker') || !pwaJs.includes("register('sw.js')")) fail('pwa.js: Service Worker ምዝገባ የለም።');
  else ok('pwa.js — Service Worker ምዝገባ አለ');
} catch (err) {
  fail(`PWA/index — ${err.message}`);
}

// 6) Firebase Auth + Firestore sync — እውነተኛ API ጥሪዎች እና «localStorage auth የለም»
try {
  const envExample = readText('.env.example');
  if (!envExample.includes('VITE_FIREBASE_API_KEY')) fail('.env.example: የ Firebase ቁልፎች መመሪያ የለም።');
  else ok('.env.example — የ Firebase ውቅር መመሪያ አለ');

  const authJs = readText('src/js/auth.js');
  const authNeeded = ['createUserWithEmailAndPassword', 'signInWithEmailAndPassword', 'signOut'];
  const missingAuth = authNeeded.filter((n) => !authJs.includes(n));
  if (missingAuth.length) fail(`auth.js: የሚከተሉት የሉም: ${missingAuth.join(', ')}`);
  else ok('auth.js — Firebase Email/Password Sign Up, Log In, Logout አለ');

  const syncJs = readText('src/js/cloud-sync.js');
  if (!syncJs.includes("'users'") || !syncJs.includes('setDoc')) fail('cloud-sync.js: ወደ Firestore users/{uid} መጻፍ የለም።');
  else ok('cloud-sync.js — Firestore offline queue + sync አለ');

  const badAuthStorage = walk(srcDir)
    .filter((f) => extname(f) === '.js')
    .filter((f) => /localStorage\.(setItem|getItem)\([^)]*(password|token|credential)/i.test(readFileSync(f, 'utf8')));
  if (badAuthStorage.length) fail(`localStorage ውስጥ የማረጋገጫ ምስጢር ተገኝቷል: ${badAuthStorage.map((f) => relative(root, f)).join(', ')}`);
  else ok('localStorage ውስጥ የይለፍ ቃል/ቶከን auth የለም');
} catch (err) {
  fail(`Firebase — ${err.message}`);
}

console.log(`\nአጠቃላይ: ${checked} ተረጋግጠዋል፣ ${errors} ስህተት።`);
process.exit(errors ? 1 : 0);
