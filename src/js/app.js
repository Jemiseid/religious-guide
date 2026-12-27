// መካነ ዙሁር — የዋናው መተግበሪያ ሞጁል
// የይዘቱን ይፈልግል ያስቀምጣል ያሳያል፤ ጥያቄ→መልስን፣ ምሳሌን፣ ኖቶችን እና ፈተናዎችን ያከሓድቃል።

import { currentRoute, onRoute, navigate } from './router.js';
import { initTheme } from './theme.js';
import { initProgress, highlightNav, toggleMobileNav } from './progress.js';
import {
  getLibrary, isBookmarked, markVisited, pendingCount,
  pullCloud, recordQuizResult, setSyncUser, toggleBookmark, flushQueue,
} from './cloud-sync.js';
import { onAuthUser } from './auth.js';
import { initAuthUI, openAuthModal } from './auth-ui.js';
import { initPwa, updateOfflineBadge } from './pwa.js';

const app = document.getElementById('app');
const cache = new Map();
let pendingSection = '';
let readingObserver = null;

const FIGURE_TITLES = {
  'neville-goddard': 'ነቪል ጎዳርድ',
  'abdul-qadir-jilani': 'ሸይኽ አብዱልቃድር ጀይላኒ',
  'ibn-arabi': 'ኢብኑ አረቢ',
  synthesis: 'ምንም ግራ መጋባት አይቀርም',
  method: 'የጥናት ዘዴ',
  library: 'የእኔ ንባብ',
};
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

function bookmarkButton(slug, sectionId, title) {
  const id = `${slug}#${sectionId}`;
  const active = isBookmarked(id);
  return `<button type="button" class="btn btn-ghost btn-small bookmark-btn ${active ? 'is-active' : ''}"
    data-bookmark="${esc(id)}" data-slug="${esc(slug)}" data-section="${esc(sectionId)}" data-title="${esc(title || '')}"
    aria-pressed="${active}" aria-label="መጽሐፍ ምልክት">${active ? '🔖 ምልክት ተደርጓል' : '🔖 ምልክት አድርግ'}</button>`;
}

function readingProgressHtml(slug) {
  const p = (getLibrary().progress || {})[slug];
  if (!p || !Number(p.percent)) return '';
  const pct = Math.min(100, Number(p.percent || 0));
  return `<div class="read-progress" aria-label="የንባብ ሂደት ${pct}%">
    <div class="read-progress-track"><div class="read-progress-fill" style="width:${pct}%"></div></div>
    <span class="read-progress-label">የንባብ ሂደት፦ ${pct}% ተጠናቋል</span>
  </div>`;
}

function renderMyReading() {
  const lib = getLibrary();
  const pending = pendingCount();
  const bookmarks = (lib.bookmarks || [])
    .map(
      (b) => `<li><a href="#/${esc(b.slug)}" data-goto-section="${esc(b.sectionId || '')}">${esc(FIGURE_TITLES[b.slug] || b.slug)} — ${esc(b.title || b.id)}</a><span class="tag">ምልክት</span></li>`
    )
    .join('');
  const progressRows = Object.entries(lib.progress || {})
    .filter(([, p]) => p && Number(p.percent) > 0)
    .map(([slug, p]) => `<li><a href="#/${esc(slug)}">${esc(FIGURE_TITLES[slug] || slug)}</a>
      <span class="read-progress" style="margin:0;flex:1;min-width:140px"><span class="read-progress-track" style="display:block"><span class="read-progress-fill" style="display:block;width:${Math.min(100, Number(p.percent || 0))}%"></span></span></span>
      <span class="tag solid">${esc(String(p.percent))}%</span></li>`)
    .join('');
  const quizRows = Object.entries(lib.quizResults || {})
    .map(([slug, q]) => `<li><a href="#/${esc(slug)}">${esc(FIGURE_TITLES[slug] || slug)}</a><span class="tag ok">ምርጥ ውጤት ${esc(String(q.best))} / ${esc(String(q.total))}</span></li>`)
    .join('');

  return `
    <section class="section" id="my-reading">
      <div class="section-head">
        <span class="kicker">የእኔ ንባብ</span>
        <h2>ምልክቶች፣ ሂደት እና የፈተና ውጤቶች</h2>
        <p>እዚህ ያሉት ሁሉ በመጀመሪያ በመሣሪያዎ ላይ ይቀመጣሉ፤ በመስመር ላይ ሲሆኑ ወዲያው ወደ ደመና ይመሳሰላሉ።</p>
      </div>
      <div class="grid cols-3">
        <div class="card">
          <h3>መጽሐፍ ምልክቶች</h3>
          ${bookmarks ? `<ul class="library-list">${bookmarks}</ul>` : '<p>ገና ምንም ምልክት የለም። በየክፍሉ ያለውን «🔖 ምልክት አድርግ» ይጫኑ።</p>'}
        </div>
        <div class="card">
          <h3>የንባብ ሂደት</h3>
          ${progressRows ? `<ul class="library-list">${progressRows}</ul>` : '<p>ገና የጀመሩት ክፍል የለም። አንድን ክፍል ክፍተው ያንብቡ።</p>'}
        </div>
        <div class="card">
          <h3>የፈተና ውጤቶች</h3>
          ${quizRows ? `<ul class="library-list">${quizRows}</ul>` : '<p>ገና ፈተና የጨረሱበት ክፍል የለም። ከታች ካለው ፈተና ጀምሩ።</p>'}
        </div>
      </div>
      <div class="cta">
        ${pending > 0
          ? `<span class="tag gold">${pending} ለውጥ ወደ ደመና በመላክ ላይ</span>`
          : '<span class="tag ok">ሁሉም ለውጦች ተመሳስለዋል</span>'}
        <button type="button" class="btn btn-ghost btn-small" data-open-auth="login">በመለያ ግባ — πανዴ መሣሪያ ላይ ለማመሳሰል</button>
        <a class="btn btn-ghost btn-small" href="#/library">ሙሉ የእኔ ንባብ ገጽ</a>
      </div>
    </section>`;
}

function renderLibraryPage() {
  return `
    <header class="page-head">
      <span class="eyebrow">የእኔ ንባብ</span>
      <h1>ምልክቶች፣ ሂደት እና ውጤቶች</h1>
      <p class="subtitle">በአካባቢዎ የተቀመጡት እና (መለያ ካሎት) በደመና የተመሳሰሉት የንባብዎ ታሪክ እዚህ ነው። በመስመር ውጭም ሁሉ ይከፈታል።</p>
    </header>
    ${renderMyReading()}
    <section class="section">
      <div class="cta">
        <a class="btn btn-primary" href="#/neville-goddard">ወደ ንባብ ተመለስ</a>
        <button type="button" class="btn btn-ghost" data-open-auth="signup">አዲስ መለያ ፍጠር</button>
      </div>
    </section>`;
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

    ${renderMyReading()}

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
        <div class="qa-head-row">
          <span class="qa-label">ጥያቄ</span>
          ${bookmarkButton(d.slug || '', s.id, s.heading)}
        </div>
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
      ${readingProgressHtml(d.slug || '')}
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

function initQuiz(slug) {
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
        item.classList.add('answered');
        if (explain) explain.hidden = false;
        const scoreEl = app.querySelector('[data-score]');
        if (scoreEl) {
          const correctCount = app.querySelectorAll('.quiz-opt.correct').length;
          const total = app.querySelectorAll('.quiz-item').length;
          scoreEl.innerHTML = `ትክክል ሐሳብ፡ <strong>${correctCount}</strong> / ${total}`;
          // ፈተናው ሲጠናቀቅ ውጤቱ በአካባቢ ይቀመጣል፤ መስመር ላይ ሲሆኑ ወደ ደመና ይመሳሰላል
          const answered = app.querySelectorAll('.quiz-item.answered').length;
          if (slug && answered === total) recordQuizResult(slug, correctCount, total);
        }
      });
    });
  });
}

function bindBookmarks() {
  app.querySelectorAll('[data-bookmark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { active } = toggleBookmark({
        id: btn.dataset.bookmark,
        slug: btn.dataset.slug,
        sectionId: btn.dataset.section,
        title: btn.dataset.title,
      });
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.textContent = active ? '🔖 ምልክት ተደርጓል' : '🔖 ምልክት አድርግ';
    });
  });
}

function bindOpenAuthButtons() {
  app.querySelectorAll('[data-open-auth]').forEach((el) => {
    if (el.dataset.bound) return;
    el.dataset.bound = 'true';
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal(el.dataset.openAuth || 'login');
    });
  });
}

function observeReading(slug) {
  if (readingObserver) { readingObserver.disconnect(); readingObserver = null; }
  if (!slug) return;
  const sections = [...app.querySelectorAll('.qa[id]')].filter((s) => s.id);
  if (!sections.length) return;
  const total = sections.length;
  if (typeof IntersectionObserver === 'undefined') {
    sections.forEach((s) => markVisited(slug, s.id, total));
    return;
  }
  readingObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) markVisited(slug, en.target.id, total);
      });
    },
    { threshold: 0.35 }
  );
  sections.forEach((s) => readingObserver.observe(s));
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
      (s) => `<section class="qa" id="${esc(s.id || '')}"><div class="qa-head-row"><span class="qa-label">ጥያቄ</span>${bookmarkButton(d.slug || 'synthesis', s.id || '', s.heading)}</div><h2>${esc(s.heading)}</h2>${paragraphs(s.answer)}${bullets(s.bullets)}</section>`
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
  let quizSlug = null;
  if (route === 'home') {
    if (!siteData) siteData = (await loadData('site')) || {};
    html = renderHome(siteData);
  } else if (route === 'method') {
    if (!siteData) siteData = (await loadData('site')) || {};
    html = renderMethod(siteData);
  } else if (route === 'library') {
    html = renderLibraryPage();
  } else if (route === 'synthesis') {
    const d = await loadData('synthesis');
    html = renderSynthesis(d);
    quizSlug = 'synthesis';
  } else {
    const d = await loadData(route);
    html = renderFigure(d);
    quizSlug = route;
  }

  app.innerHTML = html;
  app.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
  initQuiz(quizSlug);
  bindBookmarks();
  bindOpenAuthButtons();
  bindScrollButtons();
  observeReading(quizSlug);
  if (pendingSection) {
    const target = document.getElementById(pendingSection);
    pendingSection = '';
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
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
  initPwa();
  initAuthUI();

  // የማረጋገጫ ሁኔታ ሲቀየር፦ የደመና ማመሳሰልን ጀምር/አቁም
  onAuthUser((user) => {
    setSyncUser(user);
    updateOfflineBadge();
    if (user) {
      pullCloud()
        .then(() => flushQueue())
        .then(() => {
          updateOfflineBadge();
          render(currentRoute());
        })
        .catch(() => updateOfflineBadge());
    }
  });
  window.addEventListener('online', () => {
    flushQueue().then(() => updateOfflineBadge());
  });
  app.addEventListener('click', (e) => {
    const link = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('[data-goto-section]')
      : null;
    if (link && link.dataset.gotoSection) pendingSection = link.dataset.gotoSection;
  });

  const navBtn = document.getElementById('nav-toggle');
  navBtn?.addEventListener('click', () => toggleMobileNav());

  app.querySelectorAll('a[href^="#/"]').forEach((a) => {
    a.addEventListener('click', () => toggleMobileNav(false));
  });

  onRoute(render);
}

document.addEventListener('DOMContentLoaded', boot);
if (document.readyState !== 'loading') boot();
