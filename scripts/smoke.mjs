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

console.log(failures ? `\nየሙከራ ስህተቶች: ${failures}` : '\nሁሉም መንገዶች በሚገባ ተሳስረዋል።');
process.exit(failures ? 1 : 0);
