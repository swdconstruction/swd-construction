import { CONFIG } from './content.js?v=7';

const buttons = document.querySelectorAll('.lang button');

function show(lang) {
  document.documentElement.lang = lang;
  document.title = lang === 'es' ? 'Privacidad | SWD Construction' : 'Privacy | SWD Construction';
  document.querySelectorAll('article').forEach(a => (a.hidden = a.lang !== lang));
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

function saved(value) {
  try {
    return value ? localStorage.setItem('swd-lang', value) : localStorage.getItem('swd-lang');
  } catch {
    return null;
  }
}

buttons.forEach(b =>
  b.addEventListener('click', () => {
    saved(b.dataset.lang);
    show(b.dataset.lang);
  })
);

const route = CONFIG.formKey ? 'service' : 'email';
document.querySelectorAll('[data-form]').forEach(p => (p.hidden = p.dataset.form !== route));
show(saved() === 'es' ? 'es' : 'en');
