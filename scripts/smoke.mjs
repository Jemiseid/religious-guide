// የስህተት-ደህንነት ሙከራ — jsdom ውስጥ መተግበሪያውን ይወስዳል እና እያንዳንዱን መንገድ ያረጋግጣል።
// ማስካት: node scripts/smoke.mjs
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd());
const html = readFileSync(join(root, 'index.html'), 'utf8');

const dom = new JSDOM(html, {
  url: 'http://localhost:4173/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
});
const { window } = dom;

global.window = window;
global.document = window.document;
global.localStorage = window.localStorage;
global.location = window.location;
global.history = window.history;
global.Event = window.Event;
global.CustomEvent = window.CustomEvent;
global.HTMLElement = window.HTMLElement;
global.Node = window.Node;
global.requestAnimationFrame = (cb) => setTimeout(cb, 0);
window.scrollTo = () => {};
global.fetch = async (url) => {
  const m = /data\/([a-z-]+)\.json$/.exec(String(url));
  if (m) {
    const body = readFileSync(join(root, 'data', `${m[1]}.json`), 'utf8');
    return { ok: true, status: 200, json: async () => JSON.parse(body), text: async () => body };
  }
  return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
};

window.fetch = global.fetch;

await import('../src/js/app.js');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const routes = ['home', 'neville-goddard', 'abdul-qadir-jilani', 'ibn-arabi', 'synthesis', 'method'];
const expects = {
  home: ['ነቪል ጎዳርድ', 'ምንም ግራ መጋባት አይቀርም', 'የጥናት ዘዴ'],
  'neville-goddard': ['ችግሩ ምንድን ነው?', 'መፍትሄው ምንድን ነው?', 'እንዴት ይሠራል?', 'ፈተና'],
  'abdul-qadir-jilani': ['ችግሩ ምንድን ነው?', 'al-Ghunya', 'ፈተና'],
  'ibn-arabi': ['ችግሩ ምንድን ነው?', 'Futuhat', 'ፈተና'],
  synthesis: ['ምንም ግራ መጋባት አይቀርም', 'የሚበላሹ አተረጓጎሞች', 'ስነ-መለኮታዊ ድንበሮች'],
  method: ['የጥናት ዘዴ', 'ቅደም ተከተሉ'],
};

let failures = 0;
for (const route of routes) {
  window.location.hash = `#/${route}`;
  window.dispatchEvent(new window.Event('hashchange'));
  let html2 = '';
  for (let i = 0; i < 40; i++) {
    await sleep(25);
    html2 = window.document.getElementById('app').innerHTML;
    if (html2 && !html2.includes('ይዘቱ እየተገኘ ነው')) break;
  }
  const missing = (expects[route] || []).filter((t) => !html2.includes(t));
  if (missing.length) {
    failures += 1;
    console.error(`✗ ${route} — የሚያስፈልጉ ቅምሾች አልተገኙም: ${missing.join(' | ')}`);
    console.error(`  (ርዕስ: ${(html2.match(/<h1[^>]*>([^<]*)</) || [])[1] || 'ምንም'})`);
  } else {
    console.log(`✓ ${route} — ${html2.length} ቁምፊ፣ ሁሉም የሚያስፈልጉ ቅምሾች ተገኝተዋል`);
  }
}

// የፈተና ስብስብ — ሦስቱ የሰዎች ገጽም ማጠቃለያውም
for (const route of ['neville-goddard', 'abdul-qadir-jilani', 'ibn-arabi', 'synthesis']) {
  window.location.hash = `#/${route}`;
  window.dispatchEvent(new window.Event('hashchange'));
  await sleep(150);
  const items = window.document.querySelectorAll('.quiz-item').length;
  const opts = window.document.querySelectorAll('.quiz-opt').length;
  console.log(`ፈተና ${route}: ${items} ንጥል፣ ${opts} ምርጫ`);
  if (items < 5 || opts < 20) failures += 1;
}

// የፈተና ምላሽ መቀመጥ — ትክክለኛውን ምርጫ ጠቅ በማድረግ
window.location.hash = '#/neville-goddard';
window.dispatchEvent(new window.Event('hashchange'));
await sleep(150);
{
  const item = window.document.querySelector('.quiz-item');
  const answer = Number(item.dataset.answer);
  const correctBtn = item.querySelector(`.quiz-opt[data-opt="${answer}"]`);
  correctBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(30);
  const marked = window.document.querySelectorAll('.quiz-opt.correct').length;
  const score = (window.document.querySelector('[data-score]') || {}).textContent || '';
  console.log(`የፈተና ምላሽ: ትክክለኛ ምልክት ${marked}፣ ውጤት "${score.trim()}"`);
  if (marked < 1 || !score.includes('1')) failures += 1;
}

// የገጽታ መቀየሪያ + የሂደት ማሳያ
{
  const before = window.document.documentElement.getAttribute('data-theme');
  window.document.getElementById('theme-toggle').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  const after = window.document.documentElement.getAttribute('data-theme');
  console.log(`ገጽታ: ${before} → ${after}`);
  if (before === after || !after) failures += 1;
  const bar = window.document.getElementById('progress-bar');
  if (!bar) failures += 1;
}

// PWA + Firebase Auth ቅጽ + offline-first Library (ምልክት/ሂደት/ውጤት)
{
  const badge = window.document.getElementById('offline-badge');
  if (!badge) { failures += 1; console.error('✗ #offline-badge የለም'); }
  else console.log(`✓ offline ምልክት አለ (state=${badge.dataset.state || '?'})`);

  const manifestLink = window.document.querySelector('link[rel="manifest"]');
  if (!manifestLink || !manifestLink.getAttribute('href').includes('manifest.webmanifest')) {
    failures += 1; console.error('✗ manifest ግንኙነት የለም');
  } else console.log('✓ manifest.webmanifest ተገናኝቷል');

  const openBtn = window.document.getElementById('auth-open-btn');
  openBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  const modal = window.document.getElementById('auth-modal');
  const passwordInput = window.document.getElementById('auth-password');
  const eyeBtn = window.document.querySelector('[data-eye-for="auth-password"]');
  if (!modal || modal.hidden) { failures += 1; console.error('✗ የማረጋገጫ ቅጽ አልተከፈተም'); }
  else console.log('✓ የማረጋገጫ ቅጽ ተከፍቷል');

  const beforeType = passwordInput.type;
  eyeBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  console.log(`eye toggle: ${beforeType} → ${passwordInput.type}`);
  if (passwordInput.type === beforeType) failures += 1;
  eyeBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

  // ስህት ኢሜል → የአማርኛ ስህተት መልዕክት
  window.document.getElementById('auth-email').value = 'ስህት-ኢሜል';
  passwordInput.value = '123456';
  window.document.getElementById('auth-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await sleep(60);
  const errBox = window.document.getElementById('auth-error');
  console.log(`የማረጋገጫ ስህተት: "${(errBox.textContent || '').trim()}"`);
  if (errBox.hidden || !errBox.textContent.includes('ኢሜል')) failures += 1;

  window.document.getElementById('auth-close-btn').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(10);
  if (!modal.hidden) failures += 1;

  // እንግዳ (guest) ምልክት → በአካባቢ + sync queue
  window.location.hash = '#/neville-goddard';
  window.dispatchEvent(new window.Event('hashchange'));
  await sleep(200);
  const bmBtn = window.document.querySelector('[data-bookmark]');
  if (!bmBtn) { failures += 1; console.error('✗ የምልክት ቁልፍ የለም'); }
  else {
    bmBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    const lib = JSON.parse(window.localStorage.getItem('makan-zuhur:library:v1') || '{}');
    const queue = JSON.parse(window.localStorage.getItem('makan-zuhur:sync-queue:v1') || '[]');
    console.log(`ምልክት: active=${bmBtn.classList.contains('is-active')}፣ bookmarks=${(lib.bookmarks || []).length}፣ queue=${queue.length}፣ badge=${badge.dataset.state || '?'}`);
    if (!bmBtn.classList.contains('is-active') || !(lib.bookmarks || []).length || !queue.length) failures += 1;
  }

  // ፈተናውን ሙሉ መልስ → ውጤት ይቀመጣል
  for (const item of [...window.document.querySelectorAll('.quiz-item')]) {
    const answer = Number(item.dataset.answer);
    const btn = item.querySelector(`.quiz-opt[data-opt="${answer}"]`);
    if (btn) btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  }
  await sleep(60);
  const lib2 = JSON.parse(window.localStorage.getItem('makan-zuhur:library:v1') || '{}');
  const qr = (lib2.quizResults || {})['neville-goddard'];
  console.log('የፈተና ውጤት ተቀምጧል:', JSON.stringify(qr || null));
  if (!qr || qr.score < 1) failures += 1;

  // የእኔ ንባብ ገጽ
  window.location.hash = '#/library';
  window.dispatchEvent(new window.Event('hashchange'));
  await sleep(200);
  const libHtml = window.document.getElementById('app').innerHTML;
  if (!libHtml.includes('የእኔ ንባብ') || !libHtml.includes('ምርጥ ውጤት')) {
    failures += 1; console.error('✗ የእኔ ንባብ ገጽ ምልክት/ውጤት አልያዘም');
  } else console.log('✓ የእኔ ንባብ ገጽ ምልክት እና የፈተና ውጤት ያሳያል');
}

console.log(failures ? `\nየሙከራ ስህተቶች: ${failures}` : '\nሁሉም መንገዶች በሚገባ ተሳስረዋል።');
process.exit(failures ? 1 : 0);
