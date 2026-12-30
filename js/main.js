import { CONFIG, EN, ES, PROJECTS, SERVICES } from './content.js?v=6';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

/* ---------- language ---------- */
let lang = 'en';
const base = {};                                         // English text as written in the HTML
$$('[data-t]').forEach(e => { base[e.dataset.t] = e.textContent; });
$$('[data-tl]').forEach(e => { base[e.dataset.tl] ??= e.getAttribute('aria-label'); });
$$('[data-ta]').forEach(e => { base[e.dataset.ta] = e.alt; });
const t = k => (lang === 'es' ? ES[k] : EN[k] ?? base[k]) ?? k;

function setLang(l, save) {
  lang = l === 'es' ? 'es' : 'en';
  document.documentElement.lang = lang;
  $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $$('[data-tl]').forEach(e => e.setAttribute('aria-label', t(e.dataset.tl)));
  $$('[data-ta]').forEach(e => { e.alt = t(e.dataset.ta); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  if (save) store.set('swd-lang', lang);
  drawServices(); drawChips(); labelCards(); clearErrors();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

/* ---------- header ---------- */
const top = $('.top'), burger = $('.burger'), menu = $('#menu');
const toggleMenu = on => { menu.classList.toggle('open', on); top.classList.toggle('menu', on); burger.setAttribute('aria-expanded', String(on)); };
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

/* ---------- plaza ---------- */
const build = $('.build'), stage = $('.stage'), canvas = $('#plaza'), steps = $$('.step'), rail = $$('#rail button'), real = $('#real'), compare = $('#compare'), cut = $('#cut');
const HOLD = .84;                                        // share of the scroll spent building; the rest reveals the photo
const START = [.06, .25, .40, .575, .76, .9];
let plaza = null, cur = 0, goal = 0, dirty = true, W = 0, H = 0, dpr = 1, touched = false;
const orbit = { az: 0, el: 0, taz: 0, tel: 0, drag: null };

const progress = () => { const r = build.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - stage.offsetHeight)); };
function measure() {
  W = stage.clientWidth; H = stage.clientHeight;
  dpr = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.6 : 1.75) * quality;
  plaza?.resize(W, H, dpr); dirty = true;
}
let quality = 1;

function paint() {
  const still = document.documentElement.classList.contains('still');   // no WebGL: one finished view
  const p = still ? .85 : Math.min(.9, cur / HOLD * .9);
  const card = still ? 0 : ease(ramp(cur, HOLD, .925)), wipe = still ? 0 : ease(ramp(cur, .935, .985));
  const night = ramp(p, .765, .80);
  stage.style.setProperty('--dusk', night.toFixed(3)); stage.style.setProperty('--card', card.toFixed(3));
  stage.classList.toggle('night', night > .5);
  steps.forEach((s, i) => s.classList.toggle('on', still ? !i : p >= +s.dataset.from && p < +s.dataset.to && card < .05));
  rail.forEach((b, i) => { b.style.setProperty('--f', ramp(p, START[i], START[i + 1]).toFixed(3)); b.toggleAttribute('aria-current', p >= START[i] && p < START[i + 1]); });
  $('#rail').style.cssText = card > 0 ? `opacity:${1 - Math.min(1, card * 3)};visibility:${card > .33 ? 'hidden' : 'visible'}` : '';
  real.style.opacity = card > .02 ? 1 : 0; real.style.visibility = card > .02 ? 'visible' : 'hidden'; real.style.pointerEvents = wipe > .5 ? 'auto' : 'none';
  real.style.setProperty('--txt', ramp(card, .5, 1)); real.style.setProperty('--ui', wipe);
  if (!touched) { compare.style.setProperty('--cut', mix(100, 50, wipe) + '%'); }

  // The camera frames the plaza inside this rectangle: right of the text, then the photo card.
  const wide = W > 900;
  const hb = top.offsetHeight, rb = $('#rail').offsetHeight;
  const a = wide ? { x: W * .28, y: hb, w: W * .72, h: H - hb - rb } : { x: 0, y: H * .41, w: W, h: H * .59 - rb };
  // On phones the first view starts with the whole plaza below the buttons, then grows into place.
  const intro = !wide && plaza && !still ? 1 - ease(ramp(p, .05, .11)) : 0;
  if (intro > 0) {
    const e = plaza.extent(0, a), y0 = steps[0].offsetTop + steps[0].offsetHeight + 16, room = H - rb - 6 - y0;
    const k = clamp(Math.min(room / (e.bottom - e.top), (W - 20) / (e.right - e.left)), .62, 1.15);
    a.x = mix(a.x, W / 2 - ((e.left + e.right) / 2 - a.x) * k, intro); a.y = mix(a.y, y0 - (e.top - a.y) * k, intro);
    a.w *= mix(1, k, intro); a.h *= mix(1, k, intro);
  }
  const c = compare.getBoundingClientRect(), s = stage.getBoundingClientRect();
  const b = { x: c.left - s.left, y: c.top - s.top, w: c.width, h: c.height };
  const rect = { x: mix(a.x, b.x, card), y: mix(a.y, b.y, card), w: mix(a.w, b.w, card), h: mix(a.h, b.h, card) };
  canvas.style.clipPath = card > 0 ? `inset(${b.y * card}px ${(W - b.x - b.w) * card}px ${(H - b.y - b.h) * card}px ${b.x * card}px round ${(wide ? 38 : 28) * Math.min(1, card * 2)}px)` : '';
  plaza?.render(p, rect, orbit);

  const y = scrollY, over = y < build.offsetHeight - 60 ? (night > .5 || card > .3) : !!$$('.projects,.foot').some(e => { const r = e.getBoundingClientRect(); return r.top < 40 && r.bottom > hb + 2; });
  top.classList.toggle('dark', over);
}

let last = 0, slow = 0, seen = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
  goal = progress();
  const inView = build.getBoundingClientRect().bottom > 0;
  const k = 1 - Math.exp(-dt * 7.5), before = cur;
  cur = calm ? goal : Math.abs(goal - cur) < 1e-4 ? goal : cur + (goal - cur) * k;
  orbit.az += (orbit.taz - orbit.az) * k * .7; orbit.el += (orbit.tel - orbit.el) * k * .7;
  const turning = Math.abs(orbit.taz - orbit.az) + Math.abs(orbit.tel - orbit.el) > .02;
  if (inView && (dirty || before !== cur || turning)) {
    paint(); dirty = false;
    // drop resolution once if the device cannot keep up
    if (plaza && before !== cur && ++seen > 12) { slow = slow * .9 + dt * .1; if (slow > .045 && quality > .6) { quality -= .2; slow = .016; seen = 0; measure(); } }
  } else if (!inView && headerY !== scrollY) { headerY = scrollY; paintHeader(); }
}
let headerY = -1;
function paintHeader() { const on = $$('.projects,.foot').some(e => { const r = e.getBoundingClientRect(); return r.top < 40 && r.bottom > top.offsetHeight + 2; }); top.classList.toggle('dark', on); }

rail.forEach(b => b.addEventListener('click', () => {
  const y = build.offsetTop + +b.dataset.p / .9 * HOLD * (build.offsetHeight - stage.offsetHeight);
  scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
}));
cut.addEventListener('input', () => { touched = true; compare.style.setProperty('--cut', cut.value + '%'); });

// Mouse: the view leans with the pointer, and dragging turns the plaza.
if (matchMedia('(pointer:fine)').matches && !calm) {
  stage.addEventListener('pointermove', e => {
    if (orbit.drag) { orbit.taz = orbit.drag.az + (e.clientX - orbit.drag.x) * .22; orbit.tel = clamp(orbit.drag.el + (e.clientY - orbit.drag.y) * .12, -14, 26); }
    else { orbit.taz = (e.clientX / W - .5) * 9; orbit.tel = (e.clientY / H - .5) * 4; }
  });
  stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button,input')) return; orbit.drag = { x: e.clientX, y: e.clientY, az: orbit.az, el: orbit.el }; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { orbit.drag = null; orbit.taz = 0; orbit.tel = 0; stage.style.cursor = ''; });
}

async function startPlaza() {
  measure(); paint();
  try {
    const { createPlaza } = await import('./plaza.js?v=3');
    plaza = createPlaza(canvas, { mobile: innerWidth < 900, calm });
    canvas.addEventListener('webglcontextlost', () => fallback());
    measure(); goal = cur = progress(); paint();
  } catch (e) { console.warn('3D plaza unavailable, showing the photo instead.', e); fallback(); }
}
function fallback() { plaza = null; document.documentElement.classList.add('nogl', 'still'); stage.style.setProperty('--dusk', 1); stage.classList.add('night'); const h = $('[data-t="hero.text"]'); if (h) { h.dataset.t = 'hero.still'; h.textContent = t('hero.still'); } dirty = true; }
new ResizeObserver(measure).observe(stage);

/* ---------- projects ---------- */
const reel = $('#reel'), tabs = $('#tabs'), about = $('#about'), count = $('#count');
let pi = 0, at = -1, cards = [];
const CAMERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5.5" width="13.5" height="13" rx="3"/><path d="M15.5 10.4 L22 6.6 V17.4 L15.5 13.6 Z"/></svg>';
const nameOf = p => (lang === 'es' && p.nameEs) || p.name;
tabs.innerHTML = PROJECTS.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="reel" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><img src="${p.items[p.cover].sm}" alt="" loading="lazy"><span></span></button>`).join('');
$$('button', tabs).forEach((b, i, all) => {
  b.addEventListener('click', () => { openProject(i); toGallery(); });
  b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + all.length) % all.length; if (!all[n].offsetParent) showAll(); openProject(n); all[n].focus(); } });
});
// The list starts short; the button under it brings in the rest.
const more = $('#more');
function showAll() { tabs.classList.add('all'); more.hidden = true; }
more.addEventListener('click', () => { const next = $$('button', tabs).find(b => !b.offsetParent); showAll(); if (next) next.focus({ preventScroll: true }); });
function openProject(i) {
  pi = i; at = -1; const p = PROJECTS[i];
  $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
  reel.setAttribute('aria-labelledby', 'tab-' + p.id);
  reel.innerHTML = p.items.map(m => `<button type="button" class="card${m.video ? ' vid' : ''}"><span><img src="${m.sm}" alt="" loading="lazy" draggable="false">${m.video ? `<video muted loop playsinline preload="none" src="${m.video}"></video>` : ''}</span><em>${m.video ? CAMERA : ''}<b></b></em></button>`).join('');
  cards = $$('.card', reel);
  cards.forEach((c, k) => c.addEventListener('click', () => { if (moved) return; k === at ? openBox(k) : goTo(k); }));
  labelCards();
  const first = Math.min(2, (p.items.length - 1) >> 1); reel.scrollTo({ left: cards[first].offsetLeft - (reel.clientWidth - cards[first].offsetWidth) / 2, behavior: 'instant' });
  turn();
}
// On phones the project buttons fill the screen, so a tap also brings the gallery into view.
// With the full list open on a computer, the page moves just enough to show the whole photo.
function toGallery() {
  if (innerWidth > 900) { if (tabs.classList.contains('all')) reel.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); return; }
  const room = innerHeight - top.offsetHeight, y = reel.getBoundingClientRect().top + scrollY - top.offsetHeight - Math.max(0, Math.min(24, room - reel.offsetHeight));
  scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
}
function labelCards() {
  const p = PROJECTS[pi]; if (!cards.length) return;
  $$('button span', tabs).forEach((s, i) => { s.textContent = nameOf(PROJECTS[i]); }); more.textContent = t('more').replace('#', PROJECTS.length);
  cards.forEach((c, k) => { const m = p.items[k]; $('b', c).textContent = m[lang]; $('img', c).alt = m[lang]; c.setAttribute('aria-label', m.video ? `${m[lang]} (${t('video').toLowerCase()})` : m[lang]); });
  about.innerHTML = `<strong></strong><span></span><p></p>`;
  $('strong', about).textContent = nameOf(p); $('span', about).textContent = p.place; $('p', about).textContent = p[lang];
}
const goTo = k => { k = clamp(k, 0, cards.length - 1); const c = cards[k]; reel.scrollTo({ left: c.offsetLeft - (reel.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
function turn() {                                        // cards fold away from the center, like photos on a ring
  if (!cards.length) return;
  const w = cards[0].offsetWidth, mid = reel.scrollLeft + reel.clientWidth / 2, P = 1300, gap = innerWidth < 900 ? 16 : 44;
  let best = 0, bd = 1e9;
  // Fold each card, then measure how wide it looks so every gap can be the same size.
  const pose = cards.map((c, k) => {
    const d = (c.offsetLeft + w / 2 - mid) / w, a = Math.abs(d), f = Math.min(a, 1), far = Math.max(0, a - 1);
    if (a < bd) { bd = a; best = k; }
    const z = -f * 150 - far * 95, r = -Math.sign(d) * (f * 38 + Math.min(far, 2) * 9), th = r * Math.PI / 180;
    const edge = x => x * Math.cos(th) * P / (P - z + x * Math.sin(th));
    return { d, a, z, r, L: -edge(-w / 2), R: edge(w / 2), x: 0 };
  });
  for (let k = 1; k < pose.length; k++) pose[k].x = pose[k - 1].x + pose[k - 1].R + gap + pose[k].L;
  const pos = clamp(-pose[0].d, 0, pose.length - 1), i0 = Math.min(Math.floor(pos), pose.length - 2), zero = mix(pose[i0].x, pose[i0 + 1].x, pos - i0);
  cards.forEach((c, k) => {
    const q = pose[k];
    c.style.transform = `translateX(${(q.x - zero - q.d * w).toFixed(2)}px) perspective(${P}px) translateZ(${q.z.toFixed(1)}px) rotateY(${q.r.toFixed(2)}deg)`;
    c.style.zIndex = 50 - Math.round(q.a * 4); c.style.setProperty('--shade', clamp(q.a * .26, 0, .66).toFixed(2));
  });
  if (best !== at) {
    at = best; count.textContent = `${at + 1} / ${cards.length}`;
    cards.forEach((c, k) => { c.toggleAttribute('aria-current', k === at); c.tabIndex = k === at ? 0 : -1; });
    $('#prev').disabled = at === 0; $('#next').disabled = at === cards.length - 1; playCenter();
  }
}
let reelSeen = false;
function playCenter() {
  cards.forEach((c, k) => { const v = $('video', c); if (!v) return; if (k === at && reelSeen && !calm) { v.play().then(() => v.classList.add('live')).catch(() => { /* poster stays */ }); } else { v.pause(); v.classList.remove('live'); } });
}
new IntersectionObserver(e => { reelSeen = e[0].isIntersecting; playCenter(); }, { threshold: .3 }).observe(reel);
let ticking = false; reel.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; turn(); }); } }, { passive: true });
new ResizeObserver(() => turn()).observe(reel);
$('#prev').addEventListener('click', () => goTo(at - 1)); $('#next').addEventListener('click', () => goTo(at + 1));
reel.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); goTo(at + d); } });
// drag with the mouse (touch already scrolls natively)
let grab = null, moved = false;
reel.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && !e.button) grab = { x: e.clientX, l: reel.scrollLeft }; });
addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab.x; if (Math.abs(d) > 5) { moved = true; reel.classList.add('drag'); } if (moved) reel.scrollLeft = grab.l - d * 1.15; });
addEventListener('pointerup', e => { if (!grab) return; const d = e.clientX - grab.x; grab = null; if (moved) { const k = at; reel.classList.remove('drag'); goTo(Math.abs(d) > 40 && k === startAt ? k - Math.sign(d) : k); setTimeout(() => { moved = false; }, 30); } });
let startAt = 0; reel.addEventListener('pointerdown', () => { startAt = at; });

/* ---------- lightbox ---------- */
const box = $('#box'), media = $('#boxMedia'); let bi = 0;
function openBox(k) { showBox(k); box.showModal(); $('#boxX').focus({ preventScroll: true }); document.documentElement.style.overflow = 'hidden'; }
function showBox(k) {
  const items = PROJECTS[pi].items; bi = (k + items.length) % items.length; const m = items[bi];
  media.innerHTML = m.video ? `<video src="${m.video}" poster="${m.sm}" controls loop playsinline ${calm ? '' : 'autoplay'} muted></video>` : `<img src="${m.src}" alt="">`;
  if (!m.video) media.firstChild.alt = m[lang];
  $('#boxCap').textContent = `${m[lang]}, ${nameOf(PROJECTS[pi])}`;
}
$('#boxX').addEventListener('click', () => box.close()); $('#boxP').addEventListener('click', () => showBox(bi - 1)); $('#boxN').addEventListener('click', () => showBox(bi + 1));
box.addEventListener('click', e => { if (e.target === media || e.target === box) box.close(); });
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') showBox(bi + 1); if (e.key === 'ArrowLeft') showBox(bi - 1); });
box.addEventListener('close', () => { media.innerHTML = ''; document.documentElement.style.overflow = ''; goTo(bi); });

/* ---------- services ---------- */
let si = 0;
$('#svcPhoto').innerHTML = SERVICES.map((s, i) => `<img src="assets/img/${s.img}.webp" alt="" loading="lazy" class="${i ? '' : 'on'}">`).join('');
function drawServices() {
  $('#svc').innerHTML = SERVICES.map((s, i) => `<li class="${i === si ? 'on' : ''}"><button type="button" aria-expanded="${i === si}" aria-controls="svc-${s.id}"><h3>${s[lang][0]}</h3></button><div class="more" id="svc-${s.id}"><div><p>${s[lang][1]}</p><img src="assets/img/${s.img}-sm.webp" alt="" loading="lazy"></div></div></li>`).join('');
  $$('#svc button').forEach((b, i) => { b.addEventListener('click', () => pickService(i)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && innerWidth > 900) pickService(i); }); });
}
function pickService(i) {
  si = i; $$('#svc li').forEach((l, k) => { l.classList.toggle('on', k === i); $('button', l).setAttribute('aria-expanded', String(k === i)); });
  $$('#svcPhoto img').forEach((m, k) => m.classList.toggle('on', k === i));
}

/* ---------- bid form ---------- */
const form = $('#form'), done = $('#done'), err = $('#formErr');
function drawChips() {
  const on = new Set($$('#chips input:checked').map(i => i.value));
  $('#chips').innerHTML = SERVICES.map(s => `<label><input type="checkbox" name="scope" id="c-${s.id}" value="${s.id}" ${on.has(s.id) ? 'checked' : ''}><span>${s[lang][0]}</span></label>`).join('');
}
function clearErrors() { $$('.f.bad', form).forEach(clearField); err.textContent = ''; }
function clearField(f) { f.classList.remove('bad'); $('.msg', f)?.remove(); const i = $('input', f); i?.removeAttribute('aria-invalid'); i?.removeAttribute('aria-describedby'); }
function check(i) {
  const v = i.value.trim(); let k = '';
  if (i.required && !v) k = 'e.required'; else if (i.type === 'email' && !/^\S+@\S+\.[^\s.]{2,}$/.test(v)) k = 'e.email'; else if (i.type === 'url' && v && !/^https?:\/\/\S+\.\S+/i.test(v)) k = 'e.url';
  const f = i.closest('.f'); clearField(f);
  if (k) { f.classList.add('bad'); const m = document.createElement('span'); m.className = 'msg'; m.id = i.id + '-e'; m.textContent = t(k); f.append(m); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', m.id); }
  return !k;
}
form.addEventListener('focusout', e => { if (e.target.matches('.f input:not([type=checkbox])') && (e.target.value || e.target.closest('.bad'))) check(e.target); });
const draft = () => { const d = Object.fromEntries(new FormData(form)); d.scope = $$('#chips input:checked').map(i => i.value); return d; };
form.addEventListener('input', () => { try { sessionStorage.setItem('swd-bid', JSON.stringify(draft())); } catch { /* fine */ } });
function restore() { try { const d = JSON.parse(sessionStorage.getItem('swd-bid') || '{}'); for (const [k, v] of Object.entries(d)) if (k !== 'scope' && form.elements[k]) form.elements[k].value = v; (d.scope || []).forEach(s => { const c = $('#c-' + s); if (c) c.checked = true; }); } catch { /* fine */ } }

form.addEventListener('submit', async e => {
  e.preventDefault(); err.textContent = '';
  const bad = $$('.f input:not([type=checkbox])', form).filter(i => !check(i));
  if (bad.length) { err.textContent = t('e.sum'); bad[0].focus(); return; }
  const d = draft(), scope = SERVICES.filter(s => d.scope.includes(s.id)).map(s => s[lang][0]).join(', ');
  const L = k => (lang === 'es' ? ES[k] : base[k]);
  const body = [['f.name', d.name], ['f.company', d.company], ['f.email', d.email], ['f.phone', d.phone], ['f.project', d.project], ['f.due', d.due], ['f.scope', scope], ['f.plans', d.plans], ['f.notes', d.notes]].filter(r => r[1]).map(([k, v]) => `${L(k)}: ${v}`).join('\n');
  const subject = `${t('m.subject')}: ${d.project} (${d.company})`;
  let sent = false;
  if (CONFIG.formKey) {
    const b = $('button', form); b.disabled = true;
    try { const r = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: CONFIG.formKey, subject, from_name: 'SWD website', name: d.name, email: d.email, message: body }) }); if (!r.ok || (await r.json()).success === false) throw new Error(r.status); sent = true; }
    catch { err.textContent = `${t('e.net')} ${CONFIG.email}.`; return; } finally { $('.send button').disabled = false; }
  }
  const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#doneTitle').textContent = t(sent ? 'done.sent' : 'done.ready'); $('#doneText').textContent = t(sent ? 'done.sentText' : 'done.readyText'); $('#doneBody').textContent = body;
  $('#doneMail').href = href; $('#doneMail').hidden = sent; $('#doneCopy').hidden = sent; $('#doneBack').hidden = sent;
  form.hidden = true; done.hidden = false; done.focus();
  if (sent) { form.reset(); try { sessionStorage.removeItem('swd-bid'); } catch { /* fine */ } } else location.href = href;
});
$('#doneBack').addEventListener('click', () => { done.hidden = true; form.hidden = false; $('#f-name').focus(); });
$('#doneCopy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#doneBody').textContent); } catch { const r = document.createRange(); r.selectNodeContents($('#doneBody')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand?.('copy'); } b.textContent = t('done.copied'); setTimeout(() => { b.textContent = t('done.copy'); }, 1800); });

/* ---------- go ---------- */
$('#year').textContent = new Date().getFullYear();
const asked = new URLSearchParams(location.search).get('lang');
openProject(0); setLang(asked || store.get('swd-lang') || 'en'); restore();
startPlaza(); requestAnimationFrame(frame);
