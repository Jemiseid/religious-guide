// የማረጋገጫ በይነገጽ — መግቢያ/ምዝገባ ቅጽ፣ የይለፍ ቃል አሳይ/ደብቅ (eye toggle)፣
// የአማርኛ ስህተት መልዕክቶች እና በራስላይ ያለው የጽፈካ አካባቢ።
import { amharicAuthError, initAuth, logIn, logOut, onAuthUser, signUp } from './auth.js';
import { isFirebaseConfigured } from './firebase-config.js';

let mode = 'login'; // 'login' | 'signup'
let booted = false;

const $ = (id) => document.getElementById(id);

function setMode(next) {
  mode = next === 'signup' ? 'signup' : 'login';
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    const active = btn.dataset.authTab === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  const submit = $('auth-submit-btn');
  if (submit) submit.textContent = mode === 'signup' ? 'ተመዝገብ' : 'ግባ';
  const title = $('auth-modal-title');
  if (title) title.textContent = mode === 'signup' ? 'አዲስ መለያ ፍጠር' : 'ወደ መለያህ ግባ';
  hideError();
}

function showError(message) {
  const box = $('auth-error');
  if (!box) return;
  box.textContent = message;
  box.hidden = false;
}

function hideError() {
  const box = $('auth-error');
  if (box) { box.hidden = true; box.textContent = ''; }
}

export function openAuthModal(nextMode) {
  if (nextMode) setMode(nextMode);
  const modal = $('auth-modal');
  if (!modal) return;
  modal.hidden = false;
  document.body.classList.add('auth-open');
  const email = $('auth-email');
  if (email) email.focus();
}

export function closeAuthModal() {
  const modal = $('auth-modal');
  if (modal) modal.hidden = true;
  document.body.classList.remove('auth-open');
}

function renderHeaderState(user) {
  const openBtn = $('auth-open-btn');
  const userBox = $('auth-user-box');
  const emailEl = $('auth-email-text');
  if (user) {
    if (openBtn) openBtn.hidden = true;
    if (userBox) userBox.hidden = false;
    if (emailEl) emailEl.textContent = user.email || '';
  } else {
    if (openBtn) openBtn.hidden = false;
    if (userBox) userBox.hidden = true;
    if (emailEl) emailEl.textContent = '';
  }
}

function bindEyeToggles() {
  document.querySelectorAll('[data-eye-for]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.eyeFor);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', String(!showing));
      btn.setAttribute('aria-label', showing ? 'የይለፍ ቃል አሳይ' : 'የይለፍ ቃል ደብቅ');
      const label = btn.querySelector('.eye-label');
      if (label) label.textContent = showing ? 'አሳይ' : 'ደብቅ';
    });
  });
}

export function initAuthUI() {
  if (booted) return;
  booted = true;
  bindEyeToggles();

  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.authTab));
  });

  $('auth-open-btn')?.addEventListener('click', () => openAuthModal('login'));
  $('auth-close-btn')?.addEventListener('click', closeAuthModal);
  $('auth-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAuthModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAuthModal();
  });
  $('auth-logout-btn')?.addEventListener('click', async () => {
    try { await logOut(); } catch (err) { console.warn(amharicAuthError(err)); }
  });
  document.querySelectorAll('[data-open-auth]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal(el.dataset.openAuth || 'login');
    });
  });

  const notice = $('auth-notice');
  const submit = $('auth-submit-btn');
  if (!isFirebaseConfigured) {
    if (notice) {
      notice.hidden = false;
      notice.textContent = 'የመስመር መግቢያ (Firebase) በዚህ ማሰማሪያ ላይ አልተዋቀረም፤ ንባብ ያለ መለያ በአካባቢዎ ይቀመጣል። ባለቤቱ .env.example ን ተከትሎ Firebase ን ማዋቀር ይችላል።';
    }
    if (submit) submit.disabled = true;
  }

  const form = $('auth-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();
    const email = $('auth-email')?.value || '';
    const password = $('auth-password')?.value || '';
    if (submit) submit.disabled = true;
    try {
      if (mode === 'signup') await signUp(email, password);
      else await logIn(email, password);
      closeAuthModal();
    } catch (err) {
      showError(amharicAuthError(err));
    } finally {
      if (submit && isFirebaseConfigured) submit.disabled = false;
    }
  });

  onAuthUser((user) => renderHeaderState(user));
  initAuth().then(() => {
    // onAuthStateChanged ሲደርስ renderHeaderState በራሱ ይጠራል
  });
}
