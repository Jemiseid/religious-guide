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

function walk(dir) {
  if (!statSync(dir, { throwIfNoEntry: false })) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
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
  } else ok('vercel.json — SPA rewrite አለ');
} catch (err) {
  fail(`vercel.json — ${err.message}`);
}

console.log(`\nአጠቃላይ: ${checked} ተረጋግጠዋል፣ ${errors} ስህተት።`);
process.exit(errors ? 1 : 0);
