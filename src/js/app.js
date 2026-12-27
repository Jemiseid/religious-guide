// መካነ ዙሁር — የዋናው መተግበሪያ ሞጁል
// የይዘቱን ይፈልግል ያስቀምጣል ያሳያል፤ ጥያቄ→መልስን፣ ምሳሌን፣ ኖቶችን እና ፈተናዎችን ያከሓድቃል።

import { currentRoute, onRoute, navigate } from './router.js';
import { initTheme } from './theme.js';
import { initProgress, highlightNav, toggleMobileNav } from './progress.js';

const app = document.getElementById('app');
const cache = new Map();
let siteData = null;
let stats = { sections: 0, questions: 0, quizzes: 0, notes: 0 };

/* ------------------------------------------------------------------ */
/* ይዘት መመዝገብ/መውሰድ                                                */
/* ------------------------------------------------------------------ */

async function loadData(name) {
  if (cache.has(name)) return cache.get(name);
  try {
    const res = await fetch(`data/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    cache.set(name, json);
    return json;
  } catch (err) {
    console.error(`የይዘት ፋይል መጫን አልተሳካም: ${name}`, err);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* ተዛማጅ ነገሮች                                                       */
/* ------------------------------------------------------------------ */

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function paragraphs(list) {
  return (list || []).map((p) => `<p>${p}</p>`).join('');
}

function bullets(list) {
  if (!list || !list.length) return '';
  return `<ul>${list.map((b) => `<li>${b}</li>`).join('')}</ul>`;
}

function citations(list) {
  if (!list || !list.length) return '';
  return `<div class="cites">
    <div class="cites-title">የመጽሐፍ ማጣቀሻ እና እርግጥነት</div>
    <ul>${list.map((c) => `<li><strong>${c.source}</strong> — ${c.note}</li>`).join('')}</ul>
  </div>`;
}

function exampleBlock(ex) {
  if (!ex) return '';
  return `<div class="example">
    <h4>${ex.title || 'ምሳሌ'}</h4>
    ${paragraphs(ex.body || [ex])}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* መነሻ ገጽ                                                           */
/* ------------------------------------------------------------------ */

function renderHome(site) {
  const hero = site.hero || {};
  const cards = (site.figures || [])
    .map(
      (f) => `<a class="card" href="#/${f.slug}">
        <div class="card-top"><h3>${esc(f.title)}</h3><span class="num">${esc(f.num || '')}</span></div>
        <p>${esc(f.subtitle || '')}</p>
        <p class="card-foot">${esc(f.life || '')} · <span class="tag solid">ክፍሉን ክፈት →</span></p>
      </a>`
    )
    .join('');

  const stats = (site.stats || [])
    .map(
      (s) => `<div class="card"><div class="card-top"><h3>${esc(s.num)}</h3><span class="tag">${esc(s.tag || '')}</span></div><p>${esc(s.label)}</p></div>`
    )
    .join('');

  const method = (site.method || [])
    .map(
      (m) => `<div class="card"><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div>`
    )
    .join('');

  const preview = (site.synthesis && site.synthesis.preview) || [];

  return `
    <section class="hero">
      <span class="hero-eyebrow">${esc(hero.eyebrow || 'የአማርኛ ጥልቅ ጥናት')}</span>
      <h1>${esc(hero.title || '')}</h1>
      <p class="lead">${esc(hero.lead || '')}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/neville-goddard">ከነቪል ጎዳርድ ጀምር</a>
        <a class="btn btn-ghost" href="#/synthesis">ምንም ግራ መጋባት አይቀርም</a>
        <a class="btn btn-ghost" href="#/method">የጥናት ዘዴ</a>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="kicker">የይዘት አቃኚ</span>
        <h2>ሦስቱ ሰዎች፣ አንድ ጥያቄ</h2>
        <p>ችግሩ ምንድን ነው? መፍትሄው ምንድን ነው? እንዴት ይሠራል? — ለእያንዳንዱ ሰው የላየሁትን ሀሳብ በተናጠል ዘርዝረህ ታገኛለህ።</p>
      </div>
      <div class="grid cols-3">${cards}</div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="kicker">የጥናቱ መጠን</span>
        <h2>የመሠረት አመጣጥ</h2>
      </div>
      <div class="grid cols-3">${stats}</div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="kicker">የጥናት ዘዴ</span>
        <h2>እንዴት ይንበባል</h2>
        <p>እያንዳንዱ ሀሳብ በመጀመሪያ በግልጽ ምሳሌ ይታያል፤ ከዚያ በጥያቄና መልስ ውስጥ ወደ ጥልቅ ምርምርና የመጽሐፍ ማጣቀሻ ይገባል።</p>
      </div>
      <div class="grid cols-2">${method}</div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="kicker">የማጠቃለያ ይዘት</span>
        <h2>${esc((site.synthesis && site.synthesis.title) || 'ምንም ግራ መጋባት አይቀርም')}</h2>
        <p>${esc((site.synthesis && site.synthesis.lead) || '')}</p>
      </div>
      <div class="grid cols-3">${preview
        .map(
          (p) => `<div class="card"><span class="tag gold">${esc(p.tag || '')}</span><h3>${esc(p.title || '')}</h3><p>${esc(p.body || '')}</p></div>`
        )
        .join('')}</div>
      <div class="cta">
        <a class="btn btn-primary" href="#/synthesis">ሙሉ ማጠቃለያውን ክፈት</a>
        <span class="tag ok">የሦስቱ ድንበሮችና የሚጣሱ ነጥቦች በአንድ ላይ</span>
      </div>
    </section>
  `;
}

/* ------------------------------------------------------------------ */
/* የግለሰብ ገጽ                                                      */
/* ------------------------------------------------------------------ */

function renderFigure(d) {
  if (!d) return notFound();

  stats.sections += (d.sections || []).length;
  stats.notes += (d.notes || []).length;
  stats.quizzes += (d.quiz || []).length;
  stats.questions += (d.sections || []).filter((s) => s.heading).length;

  const terms = (d.keyTerms || [])
    .map(
      (t) => `<div class="term">
        <span class="term-am">${esc(t.term)}</span>
        ${t.ar ? `<span class="term-ar" lang="ar">${esc(t.ar)}</span>` : ''}
        <span class="term-def">${esc(t.def || '')}</span>
      </div>`
    )
    .join('');

  const sections = (d.sections || [])
    .map(
      (s) => `<section class="qa" id="${esc(s.id)}">
        <span class="qa-label">ጥያቄ</span>
        <h2>${esc(s.heading)}</h2>
        ${s.lead ? `<p class="lead">${s.lead}</p>` : ''}
        ${exampleBlock(s.example)}
        ${paragraphs(s.answer)}
        ${bullets(s.bullets)}
        ${citations(s.citations)}
      </section>`
    )
    .join('');

  const notes = (d.notes || [])
    .map(
      (n) => `<article class="note-card">
        <div class="note-head"><h4>${esc(n.title)}</h4><span class="tag ${esc(n.tagClass || '')}">${esc(n.tag || '')}</span></div>
        ${paragraphs(n.body)}
        ${n.cite ? `<div class="note-cite"><strong>ማጣቀሻ፡</strong> ${n.cite}</div>` : ''}
      </article>`
    )
    .join('');

  const quiz = renderQuiz(d.quiz || []);

  const refs = (d.references || [])
    .map(
      (r) => `<li><strong>${esc(r.title)}</strong> <em>(${esc(r.meta || '')})</em> — ${esc(r.note || '')}</li>`
    )
    .join('');

  const navChips = (d.sections || [])
    .map((s) => `<button class="btn btn-ghost btn-small" data-scroll="${esc(s.id)}">${esc(s.heading)}</button>`)
    .join('');

  return `
    <header class="page-head">
      <span class="eyebrow">${esc(d.eyebrow || 'የግለሰብ ጥናት')}</span>
      <h1>${esc(d.title)}</h1>
      <p class="subtitle">${esc(d.subtitle || '')}</p>
      <div class="life">${(d.life || []).map((x) => `<span class="tag solid">${esc(x)}</span>`).join('')}</div>
    </header>

    <section class="section" id="overview">
      <div class="section-head">
        <span class="kicker">አጠቃላይ እይታ</span>
        <h2>ማን ነው? ምን ይናገራል?</h2>
      </div>
      <div class="prose">${paragraphs(d.overview)}</div>
    </section>

    ${terms ? `<section class="section"><div class="section-head"><span class="kicker">ዋና ቃላት</span><h2>የጥናት መድረሻ</h2></div><div class="terms">${terms}</div></section>` : ''}

    <section class="section">
      <div class="section-head">
        <span class="kicker">የውስጥ ክፍሎች</span>
        <h2>በደረጃ የተደራጀ ጥያቄዎች</h2>
      </div>
      <div class="cta" style="background:var(--bg-soft);border-style:dashed">
        ${navChips}
        <button class="btn btn-ghost btn-small" data-scroll="notes">የምዕራፍ ኖቶች</button>
        <button class="btn btn-ghost btn-small" data-scroll="quiz">ፈተና</button>
      </div>
    </section>

    ${sections}

    <section class="section" id="notes">
      <div class="section-head">
        <span class="kicker">የምዕራፍ ኖቶች</span>
        <h2>በመጽሐፍ ደረጃ የተደራጀ ኖቶች</h2>
        <p>የእያንዳንዱን ሥራ ዋና ሀሳብ፣ የእርግጥነት ደረጃ እና ማጣቀሻ በአንድ ላይ ታገኛለህ።</p>
      </div>
      <div class="notes-grid">${notes}</div>
    </section>

    <section class="section" id="quiz">
      <div class="section-head">
        <span class="kicker">ፈተና</span>
        <h2>ራስህን ፈትነህ አረጋግጥ</h2>
        <p>ትክክል ሐሳብን ምረጥ፤ ለእያንዳንዱ ምላሽ ማብራሪያ ይሰጣል።</p>
      </div>
      <p class="quiz-score" data-score>ትክክል ሐሳብ፡ <strong>0</strong> / ${(d.quiz || []).length}</p>
      <div class="quiz-list">${quiz}</div>
    </section>

    <section class="section" id="refs">
      <div class="section-head">
        <span class="kicker">ዋና መጻሕፍትና ማጣቀሻዎች</span>
        <h2>የጥናቱ ሰንጥቅ</h2>
      </div>
      <div class="cites"><ul>${refs}</ul></div>
    </section>
  `;
}

/* ------------------------------------------------------------------ */
/* ፈተና                                                             */
/* ------------------------------------------------------------------ */

const KEYS = ['ሀ', 'ሁ', 'ሂ', 'ሃ', 'ሄ', 'ህ', 'ሆ', 'ለ'];

function renderQuiz(quiz) {
  if (!quiz.length) return '<p class="notice">ለዚህ ክፍል ፈተና እየተዘጋጀ ነው።</p>';
  return quiz
    .map(
      (item, qi) => `<div class="quiz-item" data-quiz="${qi}" data-answer="${item.answer}">
        <p class="quiz-q">${qi + 1}. ${esc(item.q)}</p>
        <div class="quiz-opts">
          ${item.options.map((o, oi) => `<button class="quiz-opt" data-opt="${oi}"><span class="opt-key">${KEYS[oi] || oi + 1}</span>${esc(o)}</button>`).join('')}
        </div>
        <p class="quiz-explain" hidden>${esc(item.explain || '')}</p>
      </div>`
    )
    .join('');
}

function initQuiz() {
  app.querySelectorAll('.quiz-item').forEach((item) => {
    const opts = [...item.querySelectorAll('.quiz-opt')];
    const explain = item.querySelector('.quiz-explain');
    opts.forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.dataset.opt);
        const correct = Number(item.dataset.answer);
        opts.forEach((b) => {
          b.disabled = true;
          const idx = Number(b.dataset.opt);
          if (idx === correct) b.classList.add('correct');
          else if (idx === picked) b.classList.add('wrong');
        });
        if (explain) explain.hidden = false;
        const scoreEl = app.querySelector('[data-score]');
        if (scoreEl) {
          const correctCount = app.querySelectorAll('.quiz-opt.correct').length;
          const total = app.querySelectorAll('.quiz-item').length;
          scoreEl.innerHTML = `ትክክል ሐሳብ፡ <strong>${correctCount}</strong> / ${total}`;
        }
      });
    });
  });
}

/* ------------------------------------------------------------------ */
/* ማጠቃለያ                                                          */
/* ------------------------------------------------------------------ */

function renderSynthesis(d) {
  if (!d) return notFound();
  const converge = (d.converge || [])
    .map(
      (c) => `<div class="card"><span class="tag solid">${esc(c.tag || '')}</span><h3>${esc(c.title)}</h3><p>${c.body}</p></div>`
    )
    .join('');
  const boundaries = (d.boundaries || [])
    .map(
      (b) => `<div class="boundary"><h4>${esc(b.title)}</h4>${paragraphs(b.body)}</div>`
    )
    .join('');
  const fixes = (d.fixes || [])
    .map(
      (f) => `<div class="card fix-card">
        <div class="card-top"><h4>${esc(f.title)}</h4><span class="tag danger">የሚበላሽ አረጋጓጎም</span></div>
        <p class="fix-before"><strong>የሚበላሸው፡</strong> ${f.wrong}</p>
        <p class="fix-after"><strong>ትክክለኛው፡</strong> ${f.right}</p>
        ${f.note ? `<p>${f.note}</p>` : ''}
      </div>`
    )
    .join('');
  const qas = (d.sections || [])
    .map(
      (s) => `<section class="qa"><span class="qa-label">ጥያቄ</span><h2>${esc(s.heading)}</h2>${paragraphs(s.answer)}${bullets(s.bullets)}</section>`
    )
    .join('');

  return `
    <header class="page-head">
      <span class="eyebrow">ሙሉ ማጠቃለያ</span>
      <h1>${esc(d.title)}</h1>
      <p class="subtitle">${esc(d.subtitle || '')}</p>
    </header>
    <section class="section"><div class="prose">${paragraphs(d.overview)}</div></section>
    ${qas}
    <section class="section" id="converge">
      <div class="section-head"><span class="kicker">የግንኙነት ነጥቦች</span><h2>ሦስቱ በትክክል የሚገናኙባቸው ቦታዎች</h2></div>
      <div class="converge">${converge}</div>
    </section>
    <section class="section" id="boundaries">
      <div class="section-head"><span class="kicker">የማይጣሱ ድንበሮች</span><h2>ስነ-መለኮታዊ የማይረሩ ድንበሮች</h2></div>
      <div class="grid cols-2">${boundaries}</div>
    </section>
    <section class="section" id="fixes">
      <div class="section-head"><span class="kicker">የሚበላሹ አተረጓጎሞች</span><h2>በማኅበራዊ ሚዲያ የሚበላሹ አረጋጓጎሞችና መልሶ ማስተካከያ</h2></div>
      <div class="grid cols-2">${fixes}</div>
    </section>

    <section class="section" id="quiz">
      <div class="section-head"><span class="kicker">ፈተና</span><h2>ሦስቱን በአንድ ላይ ፈትነህ አረጋግጥ</h2></div>
      <p class="quiz-score" data-score>ትክክል ሐሳብ፡ <strong>0</strong> / ${(d.quiz || []).length}</p>
      <div class="quiz-list">${renderQuiz(d.quiz || [])}</div>
    </section>
  `;
}

/* ------------------------------------------------------------------ */
/* የጥናት ዘዴ                                                       */
/* ------------------------------------------------------------------ */

function renderMethod(site) {
  const steps = (site.methodSteps || []).map(
    (s, i) => `<div class="card"><div class="card-top"><h3>${esc(s.title)}</h3><span class="num">${i + 1}</span></div><p>${esc(s.body)}</p></div>`
  ).join('');
  const rules = (site.methodRules || []).map((r) => `<li>${r}</li>`).join('');
  return `
    <header class="page-head"><span class="eyebrow">የጥናት ልምድ</span><h1>የጥናት ዘዴ</h1>
      <p class="subtitle">${esc((site.method && site.method.lead) || 'ይህ ገጽ ብቻ ለአንድ አይነት ነው — ለሁሉም ሰው አያስፈልግም።')}</p></header>
    <section class="section"><div class="grid cols-2">${steps}</div></section>
    <section class="section"><div class="section-head"><span class="kicker">የአጻጻፍ ሕግ</span><h2>በይዘቱ ውስጥ የሚከተሉ ሥሎች</h2></div>
      <div class="prose"><ul>${rules}</ul></div></section>
  `;
}

/* ------------------------------------------------------------------ */
/* ገጽ መልሶ መስጀሪያ                                                    */
/* ------------------------------------------------------------------ */

function notFound() {
  return `<section class="section"><div class="notice"><strong>ገጹ አልተገኘም።</strong> ከማውጫው ሊስተላለፉ የሚችሉ ገጾችን ምረጥ።</div>
  <p><a class="btn btn-primary" href="#/">ወደ መነሻ ገጽ</a></p></section>`;
}

async function render(route) {
  highlightNav(route);
  toggleMobileNav(false);
  setProgressStart();
  app.innerHTML = `<section class="section"><p class="notice">ይዘቱ እየተገኘ ነው…</p></section>`;

  let html = '';
  if (route === 'home') {
    if (!siteData) siteData = (await loadData('site')) || {};
    html = renderHome(siteData);
  } else if (route === 'method') {
    if (!siteData) siteData = (await loadData('site')) || {};
    html = renderMethod(siteData);
  } else if (route === 'synthesis') {
    const d = await loadData('synthesis');
    html = renderSynthesis(d);
  } else {
    const d = await loadData(route);
    html = renderFigure(d);
  }

  app.innerHTML = html;
  app.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
  initQuiz();
  bindScrollButtons();
  updateFooter();
}

function setProgressStart() {
  const bar = document.getElementById('progress-bar');
  if (bar) bar.style.width = '0%';
}

function bindScrollButtons() {
  app.querySelectorAll('[data-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function updateFooter() {
  const el = document.getElementById('footer-count');
  if (!el) return;
  el.textContent = `ክፍሎች ${stats.sections} · ጥያቄዎች ${stats.questions} · ኖቶች ${stats.notes} · ፈተናዎች ${stats.quizzes}`;
}

/* ------------------------------------------------------------------ */
/* ማሄጀር                                                           */
/* ------------------------------------------------------------------ */

let booted = false;

function boot() {
  if (booted) return;
  booted = true;
  initTheme();
  initProgress();

  const navBtn = document.getElementById('nav-toggle');
  navBtn?.addEventListener('click', () => toggleMobileNav());

  app.querySelectorAll('a[href^="#/"]').forEach((a) => {
    a.addEventListener('click', () => toggleMobileNav(false));
  });

  onRoute(render);
}

document.addEventListener('DOMContentLoaded', boot);
if (document.readyState !== 'loading') boot();
