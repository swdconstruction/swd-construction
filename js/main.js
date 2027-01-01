import { CONFIG, EN, ES, PROJECTS, SERVICES } from './content.js?v=8';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ramp = (v, from, to) => clamp((v - from) / (to - from));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const html = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const finePointer = matchMedia('(pointer:fine)').matches;
const isPhone = () => innerWidth <= 900;
const isSideways = () => innerHeight <= 520 && innerWidth > innerHeight;
const scrollStyle = calm ? 'auto' : 'smooth';

function remember(area, key, value) {
  try {
    if (value === undefined) return area().getItem(key);
    value === null ? area().removeItem(key) : area().setItem(key, value);
  } catch {
    return null;
  }
}
const local = () => localStorage;
const session = () => sessionStorage;

const picture = (path, { size = '-sm', alt = '', lazy = true } = {}) =>
  `<picture><source srcset="${path}${size}.avif" type="image/avif"><img src="${path}-sm.webp" alt="${alt}" ${lazy ? 'loading="lazy"' : ''} decoding="async" draggable="false"></picture>`;

// Language

let lang = 'en';
const base = { title: EN.title };
$$('[data-t]').forEach(el => (base[el.dataset.t] = el.textContent));
$$('[data-tl]').forEach(el => (base[el.dataset.tl] ??= el.getAttribute('aria-label')));
$$('[data-ta]').forEach(el => (base[el.dataset.ta] = el.alt));
const t = key => (lang === 'es' ? ES[key] : (EN[key] ?? base[key])) ?? key;

function setLang(next, save) {
  lang = next === 'es' ? 'es' : 'en';
  html.lang = lang;
  document.title = t('title');
  $$('[data-t]').forEach(el => (el.textContent = t(el.dataset.t)));
  $$('[data-tl]').forEach(el => el.setAttribute('aria-label', t(el.dataset.tl)));
  $$('[data-ta]').forEach(el => (el.alt = t(el.dataset.ta)));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  if (save) remember(local, 'swd-lang', lang);
  drawServices();
  drawChips();
  labelProjects();
  clearErrors();
  measure();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

// Header and the phone action bar

const top = $('.top');
const burger = $('.burger');
const menu = $('#menu');
const bar = $('#bar');
const bidSection = $('#bid');
const darkSections = $$('.projects, .foot');

function toggleMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => e.target.closest('a') && toggleMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && toggleMenu(false));

function paintChrome() {
  const line = scrollY + view.bar + 2;
  const inHero = line < view.end;
  const dark = inHero
    ? heroIsDark
    : darkSections.some(s => s.offsetTop <= line && s.offsetTop + s.offsetHeight > line);
  top.classList.toggle('dark', dark);
  bar.classList.toggle('on', !inHero && scrollY + innerHeight * 0.8 < bidSection.offsetTop);
}

// Plaza

const build = $('.build');
const stage = $('.stage');
const canvas = $('#plaza');
const steps = $$('.step');
const railBar = $('#rail');
const rail = $$('button', railBar);
const real = $('#real');
const compare = $('#compare');
const cut = $('#cut');
const onward = $('#onward');

// One scroll, swipe or key press moves to the next stop, and that part of the build plays by itself.
// Values are plaza progress. At BUILT everything is in place; past it the photo comparison opens.
const STOPS = [0, 0.25, 0.4, 0.58, 0.77, 0.9, 1.06];
const LAST = STOPS.length - 1;
const BUILT = 0.9;
const NIGHT = [0.77, 0.8];

const view = { w: 0, h: 0, bar: 0, start: 0, span: 1, gap: 0, end: 0, frame: null, intro: null, card: null };
const orbit = { az: 0, el: 0, toAz: 0, toEl: 0, drag: null };
let plaza = null;
let quality = 1;
let stop = 0;
let pos = 0;
let speed = 0;
const play = { from: 0, to: 0, speed: 0, at: 0, time: 0 };
let enter = 0;
let enterAt = 0;
let dirty = true;
let heroIsDark = false;
let compared = false;
let flat = false;

function measure() {
  view.w = stage.clientWidth;
  view.h = stage.clientHeight;
  view.bar = top.offsetHeight;
  view.start = build.offsetTop;
  view.end = build.offsetTop + build.offsetHeight;
  view.span = Math.max(1, build.offsetHeight - view.h);
  const gap = view.span / LAST;
  const moved = Math.abs(gap - view.gap) > 1;
  const wasPinned = moved && view.gap && isPinned(view.gap);
  view.gap = gap;
  if (wasPinned) scrollToStop();
  const { w, h } = view;
  const foot = railBar.offsetHeight;
  const stacked = isPhone() && !isSideways();
  view.frame = stacked
    ? { x: 0, y: h * 0.41, w, h: h * 0.59 - foot }
    : { x: w * 0.28, y: view.bar, w: w * 0.72, h: h - view.bar - foot };
  const s = stage.getBoundingClientRect();
  const c = compare.getBoundingClientRect();
  view.card = { x: c.left - s.left, y: c.top - s.top, w: c.width, h: c.height };
  view.intro = stacked && plaza ? belowButtons(foot) : null;
  plaza?.resize(w, h, Math.min(devicePixelRatio || 1, isPhone() ? 1.6 : 1.75) * quality);
  dirty = true;
  if (plaza) paint();
  paintChrome();
}

// On phones the first view starts with the whole plaza under the buttons.
function belowButtons(foot) {
  const f = view.frame;
  const box = plaza.extent(0, f);
  const first = steps[0];
  const y = first.offsetTop + first.offsetHeight + 16;
  const room = view.h - foot - 6 - y;
  const k = clamp(
    Math.min(room / (box.bottom - box.top), (view.w - 20) / (box.right - box.left)),
    0.62,
    1.15
  );
  return {
    x: view.w / 2 - ((box.left + box.right) / 2 - f.x) * k,
    y: y - (box.top - f.y) * k,
    w: f.w * k,
    h: f.h * k
  };
}

const blend = (a, b, k) => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  w: mix(a.w, b.w, k),
  h: mix(a.h, b.h, k)
});

function paint() {
  const p = flat ? 0.85 : Math.min(BUILT, pos);
  const card = flat ? 0 : ease(ramp(pos, BUILT, 0.99));
  const wipe = flat ? 0 : ease(ramp(pos, 0.99, STOPS[LAST]));
  const night = ramp(p, ...NIGHT);
  const isNight = night > 0.5;

  stage.style.setProperty('--dusk', night.toFixed(3));
  stage.style.setProperty('--card', card.toFixed(3));
  stage.classList.toggle('night', isNight);
  stage.classList.toggle('framed', card > 0);
  stage.classList.toggle('idle', pos === play.to && enter === 1);
  steps.forEach((el, i) => {
    const lit = i === stop && card < 0.05 && isNight === (i === steps.length - 1);
    el.classList.toggle('on', flat ? !i : lit);
  });
  rail.forEach((b, i) => {
    b.style.setProperty('--f', ramp(p, STOPS[i], STOPS[i + 1]).toFixed(3));
    b.toggleAttribute('aria-current', i === stop - 1);
  });
  [railBar, onward].forEach(el => {
    el.style.opacity = 1 - Math.min(1, card * 3);
    el.style.visibility = card > 0.33 ? 'hidden' : '';
  });
  real.style.visibility = card > 0.02 ? 'visible' : 'hidden';
  real.style.pointerEvents = wipe > 0.5 ? 'auto' : 'none';
  real.style.setProperty('--txt', ramp(card, 0.5, 1).toFixed(3));
  real.style.setProperty('--ui', wipe.toFixed(3));
  if (!compared) compare.style.setProperty('--cut', `${mix(100, 50, wipe)}%`);

  if (plaza) {
    const { w, h, card: c } = view;
    let frame = view.frame;
    if (view.intro) frame = blend(view.intro, frame, ease(ramp(p, 0, 0.14)));
    frame = blend(frame, c, card);
    const inset = [c.y, w - c.x - c.w, h - c.y - c.h, c.x].map(v => `${(v * card).toFixed(1)}px`);
    const radius = (isPhone() ? 28 : 38) * Math.min(1, card * 2);
    canvas.style.clipPath = card > 0 ? `inset(${inset.join(' ')} round ${radius}px)` : '';
    plaza.render(p, frame, orbit, enter);
  }

  const wasDark = heroIsDark;
  heroIsDark = isNight || card > 0.3;
  if (wasDark !== heroIsDark) paintChrome();
  dirty = false;
}

// Eases to a stop and keeps the current speed, so changing course halfway never jolts.
function playTo(target) {
  if (target === play.to) return;
  const gap = target - pos;
  let time = Math.min(4, 6 * Math.sqrt(Math.abs(gap))) * (gap < 0 ? 0.6 : 1);
  if (speed * gap > 0) time = Math.min(time, (3 * gap) / speed);
  Object.assign(play, { from: pos, to: target, speed, at: 0, time: Math.max(0.3, time) });
}

function advance(dt) {
  if (pos === play.to) return;
  play.at += dt;
  const { from, to, time } = play;
  const x = Math.min(1, play.at / time);
  if (x === 1) {
    pos = to;
    speed = 0;
    return;
  }
  const x2 = x * x;
  const x3 = x2 * x;
  pos = from + (to - from) * (3 * x2 - 2 * x3) + play.speed * time * (x3 - 2 * x2 + x);
  pos = clamp(pos, 0, STOPS[LAST]);
  speed = ((to - from) * 6 * (x - x2)) / time + play.speed * (3 * x2 - 4 * x + 1);
}

let looping = false;
let lastTime = 0;
let pace = 0.016;
let counted = 0;

function loop(now) {
  if (!looping) return;
  requestAnimationFrame(loop);
  const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
  lastTime = now;

  const before = pos;
  advance(dt);
  const settle = 1 - Math.exp(-dt * 5);
  orbit.az += (orbit.toAz - orbit.az) * settle;
  orbit.el += (orbit.toEl - orbit.el) * settle;
  const turning = Math.abs(orbit.toAz - orbit.az) + Math.abs(orbit.toEl - orbit.el) > 0.02;
  const entering = plaza && enter < 1;
  if (entering) {
    const k = ease(clamp((now - enterAt) / 2600));
    enter = k * (2 - k);
  }
  if (dirty || turning || entering || before !== pos) paint();
  if (before !== pos) keepPace(dt);
}

// Lower the resolution a step when the device cannot hold the frame rate.
function keepPace(dt) {
  pace = pace * 0.92 + dt * 0.08;
  if (++counted < 30 || pace < 0.042 || quality < 0.65) return;
  quality -= 0.15;
  pace = 0.016;
  counted = 0;
  measure();
}

new IntersectionObserver(([entry]) => {
  const was = looping;
  looping = entry.isIntersecting;
  if (looping && !was) {
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }
}).observe(build);

// Moving between stops. The stage is pinned, so the page can jump to a stop without showing it.

const stopY = n => view.start + n * view.gap;
const isPinned = (gap = view.gap) => scrollY >= view.start - 1 && scrollY <= view.start + gap * LAST + 1;
const canStep = dir => stop + dir >= 0 && stop + dir <= LAST;
const scrollToStop = () => scrollTo({ top: stopY(stop), behavior: 'instant' });
let scrolledAt = -1e4;
let settling = 0;
let touch = null;

function setStop(n) {
  if (n === stop) return;
  stop = n;
  playTo(STOPS[n]);
  dirty = true;
}

function go(n) {
  const pinned = isPinned();
  setStop(clamp(n, 0, LAST));
  if (pinned) scrollToStop();
  else scrollTo({ top: stopY(stop), behavior: scrollStyle });
}

function settle() {
  if (!flat && !touch && isPinned() && Math.abs(scrollY - stopY(stop)) > 1) scrollToStop();
}

let scrollQueued = false;
addEventListener(
  'scroll',
  () => {
    if (!flat && Math.abs(scrollY - stopY(stop)) > 1) {
      scrolledAt = performance.now();
      setStop(clamp(Math.round((scrollY - view.start) / view.gap), 0, LAST));
      clearTimeout(settling);
      settling = setTimeout(settle, 160);
    }
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      paintChrome();
    });
  },
  { passive: true }
);

// Trackpads keep sending events after the fingers lift. A new step needs a pause, a change of
// direction or a stronger push.
const wheel = { time: -1e4, stepped: -1e4, level: 0, steady: 0, dir: 0, sum: 0 };
build.addEventListener(
  'wheel',
  e => {
    const size = Math.abs(e.deltaY) * (e.deltaMode ? 32 : 1);
    if (flat || e.ctrlKey || !size || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const now = e.timeStamp;
    const dir = Math.sign(e.deltaY);
    const since = now - wheel.stepped;
    const level = wheel.level * 0.85;
    const steady = size >= wheel.level && size > 30 ? wheel.steady + 1 : 0;
    const fresh =
      now - wheel.time > 160 ||
      dir !== wheel.dir ||
      (since > 350 && size > level * 1.6 + 8) ||
      (since > 700 && steady > 2);
    Object.assign(wheel, { time: now, level: Math.max(size, level), steady: fresh ? 0 : steady, dir });
    if (fresh) {
      const free = !isPinned() || !canStep(dir) || now - scrolledAt < 120;
      Object.assign(wheel, { sum: 0, used: false, free });
    }
    if (wheel.free || !e.cancelable) return;
    e.preventDefault();
    wheel.sum += size;
    if (wheel.used || wheel.sum < 10) return;
    wheel.used = true;
    wheel.stepped = now;
    go(stop + dir);
  },
  { passive: false }
);

build.addEventListener(
  'touchstart',
  e => {
    const [t] = e.touches;
    touch = { x: t.clientX, y: t.clientY, dir: 0, free: flat || e.touches.length > 1 || !isPinned() };
  },
  { passive: true }
);
build.addEventListener(
  'touchmove',
  e => {
    if (!touch || touch.free) return;
    const dx = touch.x - e.touches[0].clientX;
    const dy = touch.y - e.touches[0].clientY;
    if (!touch.dir) {
      touch.dir = Math.sign(dy);
      touch.free = Math.abs(dx) > Math.abs(dy) || !canStep(touch.dir) || !e.cancelable;
      if (touch.free) return;
    }
    e.preventDefault();
    if (touch.used || dy * touch.dir < 24) return;
    touch.used = true;
    go(stop + touch.dir);
  },
  { passive: false }
);
['touchend', 'touchcancel'].forEach(type =>
  build.addEventListener(type, e => {
    if (e.touches.length) return;
    touch = null;
    clearTimeout(settling);
    settling = setTimeout(settle, 160);
  })
);

addEventListener('keydown', e => {
  const back = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey);
  if (!back && !['ArrowDown', 'PageDown', ' '].includes(e.key)) return;
  const busy = e.key === ' ' ? 'a, button, input, textarea, select' : 'input, textarea, select';
  if (flat || e.defaultPrevented || e.target.closest?.(busy) || $('dialog[open]')) return;
  const dir = back ? -1 : 1;
  if (!isPinned() || !canStep(dir)) return;
  e.preventDefault();
  if (!e.repeat) go(stop + dir);
});

rail.forEach((b, i) => b.addEventListener('click', () => go(i + 1)));
onward.addEventListener('click', () => go(stop + 1));

cut.addEventListener('input', () => {
  compared = true;
  compare.style.setProperty('--cut', `${cut.value}%`);
});

if (finePointer && !calm) {
  stage.addEventListener('pointermove', e => {
    const d = orbit.drag;
    orbit.toAz = d ? d.az + (e.clientX - d.x) * 0.22 : (e.clientX / view.w - 0.5) * 9;
    orbit.toEl = d ? clamp(d.el + (e.clientY - d.y) * 0.12, -14, 26) : (e.clientY / view.h - 0.5) * 4;
  });
  stage.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a,button,input')) return;
    orbit.drag = { x: e.clientX, y: e.clientY, az: orbit.az, el: orbit.el };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
  });
  const release = () => {
    orbit.drag = null;
    orbit.toAz = orbit.toEl = 0;
    stage.classList.remove('dragging');
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
}

async function startPlaza() {
  try {
    const { createPlaza } = await import('./plaza.js?v=5');
    const scene = createPlaza(canvas, { mobile: isPhone(), calm });
    canvas.addEventListener('webglcontextlost', showPhotoInstead);
    scene.resize(view.w, view.h, 1);
    await Promise.all([scene.prepare(view.w, view.h), Promise.race([document.fonts.ready, wait(1500)])]);
    plaza = scene;
    pos = play.to = STOPS[stop];
    speed = 0;
    enterAt = performance.now();
    enter = stop ? 1 : 0;
    measure();
    stage.classList.add('ready');
  } catch (error) {
    console.warn('3D view unavailable, showing the photo instead.', error);
    showPhotoInstead();
  }
}

function showPhotoInstead() {
  plaza = null;
  flat = true;
  html.classList.add('flat');
  const text = $('[data-t="hero.text"]');
  if (text) {
    text.dataset.t = 'hero.still';
    text.textContent = t('hero.still');
  }
  measure();
  paint();
}

// Projects

const reel = $('#reel');
const tabs = $('#tabs');
const more = $('#more');
const about = $('#about');
const count = $('#count');
const prev = $('#prev');
const next = $('#next');
const CAMERA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5.5" width="13.5" height="13" rx="3"/><path d="M15.5 10.4 L22 6.6 V17.4 L15.5 13.6 Z"/></svg>';

let current = 0;
let at = -1;
let cards = [];
let reelVisible = false;

const nameOf = project => (lang === 'es' && project.nameEs) || project.name;
const centerOf = card => card.offsetLeft - (reel.clientWidth - card.offsetWidth) / 2;

tabs.innerHTML = PROJECTS.map(
  (p, i) =>
    `<button type="button" role="tab" id="tab-${p.id}" aria-controls="reel" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><img src="${p.items[p.cover].path}-th.webp" width="360" height="270" alt="" loading="lazy" decoding="async"><span></span></button>`
).join('');
const tabButtons = $$('button', tabs);

tabButtons.forEach((button, i) => {
  button.addEventListener('click', () => {
    openProject(i);
    showGallery();
  });
  button.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (i + step + tabButtons.length) % tabButtons.length;
    if (!tabButtons[n].offsetParent) showAll();
    openProject(n);
    tabButtons[n].focus();
  });
});

function showAll() {
  tabs.classList.add('all');
  more.hidden = true;
}
more.addEventListener('click', () => {
  const firstHidden = tabButtons.find(b => !b.offsetParent);
  showAll();
  firstHidden?.focus({ preventScroll: true });
});

function openProject(index) {
  current = index;
  at = -1;
  const project = PROJECTS[index];
  tabButtons.forEach((b, i) => {
    b.setAttribute('aria-selected', String(i === index));
    b.tabIndex = i === index ? 0 : -1;
  });
  reel.setAttribute('aria-labelledby', `tab-${project.id}`);
  reel.innerHTML = project.items
    .map(item => {
      const media = item.video
        ? `<img src="${item.path}.webp" alt="" loading="lazy" decoding="async" draggable="false"><video muted loop playsinline preload="none" src="${item.path}.mp4"></video>`
        : picture(item.path);
      return `<button type="button" class="card${item.video ? ' vid' : ''}"><span>${media}</span><em>${item.video ? CAMERA : ''}<b></b></em></button>`;
    })
    .join('');
  cards = $$('.card', reel);
  cards.forEach((card, i) =>
    card.addEventListener('click', () => {
      if (!grabbed) i === at ? openBox(i) : goTo(i);
    })
  );
  labelProjects();
  reel.scrollTo({ left: centerOf(cards[Math.min(2, (cards.length - 1) >> 1)]), behavior: 'instant' });
  fold();
}

function showGallery() {
  if (!isPhone()) {
    if (tabs.classList.contains('all')) reel.scrollIntoView({ block: 'nearest', behavior: scrollStyle });
    return;
  }
  const spare = clamp(innerHeight - view.bar - reel.offsetHeight, 0, 24);
  const y = reel.getBoundingClientRect().top + scrollY - view.bar - spare;
  scrollTo({ top: y, behavior: scrollStyle });
}

function labelProjects() {
  if (!cards.length) return;
  const project = PROJECTS[current];
  tabButtons.forEach((b, i) => ($('span', b).textContent = nameOf(PROJECTS[i])));
  more.textContent = t('more').replace('#', PROJECTS.length);
  cards.forEach((card, i) => {
    const item = project.items[i];
    const text = item[lang];
    $('b', card).textContent = text;
    $('img', card).alt = text;
    card.setAttribute('aria-label', item.video ? `${text} (${t('video').toLowerCase()})` : text);
  });
  about.innerHTML = '<strong></strong><span></span><p></p>';
  $('strong', about).textContent = nameOf(project);
  $('span', about).textContent = project.place;
  $('p', about).textContent = project[lang];
}

const goTo = i =>
  reel.scrollTo({ left: centerOf(cards[clamp(i, 0, cards.length - 1)]), behavior: scrollStyle });

// Cards turn away from the center. Each one is measured as it looks on screen so every gap matches.
function fold() {
  if (!cards.length) return;
  const DEPTH = 1300;
  const gap = isPhone() ? 16 : 44;
  const w = cards[0].offsetWidth;
  const middle = reel.scrollLeft + reel.clientWidth / 2;
  const poses = cards.map(card => {
    const d = (card.offsetLeft + w / 2 - middle) / w;
    const away = Math.abs(d);
    const near = Math.min(away, 1);
    const far = Math.max(0, away - 1);
    const z = -near * 150 - far * 95;
    const turn = -Math.sign(d) * (near * 38 + Math.min(far, 2) * 9);
    const rad = (turn * Math.PI) / 180;
    const edge = x => (x * Math.cos(rad) * DEPTH) / (DEPTH - z + x * Math.sin(rad));
    return { d, away, z, turn, left: -edge(-w / 2), right: edge(w / 2), x: 0 };
  });
  for (let i = 1; i < poses.length; i++) {
    poses[i].x = poses[i - 1].x + poses[i - 1].right + gap + poses[i].left;
  }
  const place = clamp(-poses[0].d, 0, poses.length - 1);
  const i0 = Math.min(Math.floor(place), poses.length - 2);
  const origin = mix(poses[i0].x, poses[i0 + 1].x, place - i0);

  cards.forEach((card, i) => {
    const { d, away, z, turn, x } = poses[i];
    card.style.transform = `translateX(${(x - origin - d * w).toFixed(2)}px) perspective(${DEPTH}px) translateZ(${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
    card.style.zIndex = 50 - Math.round(away * 4);
    card.style.setProperty('--shade', clamp(away * 0.26, 0, 0.66).toFixed(2));
  });

  const nearest = Math.round(place);
  if (nearest === at) return;
  at = nearest;
  count.textContent = `${at + 1} / ${cards.length}`;
  cards.forEach((card, i) => {
    card.toggleAttribute('aria-current', i === at);
    card.tabIndex = i === at ? 0 : -1;
  });
  prev.disabled = at === 0;
  next.disabled = at === cards.length - 1;
  playCenter();
}

function playCenter() {
  cards.forEach((card, i) => {
    const video = $('video', card);
    if (!video) return;
    if (i === at && reelVisible && !calm) {
      video.play().then(
        () => video.classList.add('live'),
        () => {}
      );
    } else {
      video.pause();
      video.classList.remove('live');
    }
  });
}

new IntersectionObserver(
  ([entry]) => {
    reelVisible = entry.isIntersecting;
    playCenter();
  },
  { threshold: 0.3 }
).observe(reel);
new ResizeObserver(fold).observe(reel);

let foldQueued = false;
reel.addEventListener(
  'scroll',
  () => {
    if (foldQueued) return;
    foldQueued = true;
    requestAnimationFrame(() => {
      foldQueued = false;
      fold();
    });
  },
  { passive: true }
);
prev.addEventListener('click', () => goTo(at - 1));
next.addEventListener('click', () => goTo(at + 1));
reel.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  goTo(at + step);
});

let grab = null;
let grabbed = false;
reel.addEventListener('pointerdown', e => {
  grabbed = false;
  if (e.pointerType === 'mouse' && !e.button) grab = { x: e.clientX, left: reel.scrollLeft, from: at };
});
addEventListener('pointermove', e => {
  if (!grab) return;
  const dx = e.clientX - grab.x;
  if (Math.abs(dx) > 5) {
    grabbed = true;
    reel.classList.add('drag');
  }
  if (grabbed) reel.scrollLeft = grab.left - dx * 1.15;
});
addEventListener('pointerup', e => {
  if (!grab) return;
  const dx = e.clientX - grab.x;
  const from = grab.from;
  grab = null;
  if (!grabbed) return;
  reel.classList.remove('drag');
  goTo(Math.abs(dx) > 40 && at === from ? at - Math.sign(dx) : at);
  setTimeout(() => (grabbed = false), 30);
});

// Full-screen viewer

const box = $('#box');
const media = $('#boxMedia');
let shown = 0;

function openBox(i) {
  showInBox(i);
  box.showModal();
  $('#boxX').focus({ preventScroll: true });
  html.style.overflow = 'hidden';
}

function showInBox(i) {
  const { items } = PROJECTS[current];
  shown = (i + items.length) % items.length;
  const item = items[shown];
  const small = $('img', cards[shown]);
  const ratio = small.naturalWidth ? small.naturalWidth / small.naturalHeight : 3 / 4;
  const preview = small.currentSrc ? `url("${small.currentSrc}")` : 'none';
  media.style.setProperty('--r', item.video ? 9 / 16 : ratio.toFixed(4));
  media.innerHTML = item.video
    ? `<video src="${item.path}.mp4" poster="${item.path}.webp" controls loop muted playsinline ${calm ? '' : 'autoplay'}></video>`
    : picture(item.path, { size: '', lazy: false });
  const el = $('img, video', media);
  el.style.backgroundImage = preview;
  if (!item.video) el.alt = item[lang];
  $('#boxCap').textContent = `${item[lang]}, ${nameOf(PROJECTS[current])}`;
}

$('#boxX').addEventListener('click', () => box.close());
$('#boxP').addEventListener('click', () => showInBox(shown - 1));
$('#boxN').addEventListener('click', () => showInBox(shown + 1));
box.addEventListener('click', e => (e.target === media || e.target === box) && box.close());
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') showInBox(shown + 1);
  if (e.key === 'ArrowLeft') showInBox(shown - 1);
});
box.addEventListener('close', () => {
  media.innerHTML = '';
  html.style.overflow = '';
  goTo(shown);
});

// Services

const servicePhoto = $('#svcPhoto');
let service = 0;
servicePhoto.innerHTML = SERVICES.map(() => '<div></div>').join('');

function drawServices() {
  $('#svc').innerHTML = SERVICES.map(
    (s, i) =>
      `<li><button type="button" aria-expanded="false" aria-controls="svc-${s.id}"><h3>${s[lang][0]}</h3></button><div class="more" id="svc-${s.id}"><div><p>${s[lang][1]}</p><div class="svc-img"></div></div></div></li>`
  ).join('');
  $$('#svc button').forEach((b, i) => {
    b.addEventListener('click', () => pickService(i));
    b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && !isPhone() && pickService(i));
  });
  pickService(service);
}

function pickService(index) {
  service = index;
  const { id, photo } = SERVICES[index];
  $$('#svc li').forEach((li, i) => {
    li.classList.toggle('on', i === index);
    $('button', li).setAttribute('aria-expanded', String(i === index));
  });
  if (isPhone()) {
    const slot = $$('.svc-img')[index];
    if (!slot.firstChild) slot.innerHTML = picture(`assets/img/${photo}`);
    return;
  }
  const slots = [...servicePhoto.children];
  const slot = slots[index];
  if (!slot.firstChild) {
    slot.innerHTML = `<picture><source srcset="assets/img/service-${id}.avif" type="image/avif"><img src="assets/img/${photo}-sm.webp" alt="" loading="lazy" decoding="async"></picture>`;
  }
  const img = $('img', slot);
  const show = () => service === index && slots.forEach((s, i) => s.classList.toggle('on', i === index));
  img.complete && img.naturalWidth ? show() : img.addEventListener('load', show, { once: true });
}

// Bid form

const form = $('#form');
const done = $('#done');
const formError = $('#formErr');
const send = $('.send button');
const fields = $$('.f input:not([type=checkbox])', form);

function drawChips() {
  const checked = new Set($$('#chips input:checked').map(i => i.value));
  $('#chips').innerHTML = SERVICES.map(
    s =>
      `<label><input type="checkbox" name="scope" id="c-${s.id}" value="${s.id}" ${checked.has(s.id) ? 'checked' : ''}><span>${s[lang][0]}</span></label>`
  ).join('');
}

function clearField(field) {
  field.classList.remove('bad');
  $('.msg', field)?.remove();
  const input = $('input', field);
  input?.removeAttribute('aria-invalid');
  input?.removeAttribute('aria-describedby');
}
function clearErrors() {
  $$('.f.bad', form).forEach(clearField);
  formError.textContent = '';
}

function problemWith(input) {
  const value = input.value.trim();
  if (input.required && !value) return 'e.required';
  if (input.type === 'email' && !/^\S+@\S+\.[^\s.]{2,}$/.test(value)) return 'e.email';
  if (input.type === 'url' && value && !/^https?:\/\/\S+\.\S+/i.test(value)) return 'e.url';
  return '';
}

function check(input) {
  const field = input.closest('.f');
  const problem = problemWith(input);
  clearField(field);
  if (!problem) return true;
  const message = document.createElement('span');
  message.className = 'msg';
  message.id = `${input.id}-e`;
  message.textContent = t(problem);
  field.classList.add('bad');
  field.append(message);
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', message.id);
  return false;
}

form.addEventListener('focusout', e => {
  if (fields.includes(e.target) && (e.target.value || e.target.closest('.bad'))) check(e.target);
});

function readForm() {
  const data = Object.fromEntries(new FormData(form));
  data.scope = $$('#chips input:checked').map(i => i.value);
  return data;
}
form.addEventListener('input', () => remember(session, 'swd-bid', JSON.stringify(readForm())));

function restoreDraft() {
  const saved = remember(session, 'swd-bid');
  if (!saved) return;
  const { scope = [], ...values } = JSON.parse(saved);
  Object.entries(values).forEach(([name, value]) => {
    if (form.elements[name]) form.elements[name].value = value;
  });
  scope.forEach(id => {
    const chip = $(`#c-${id}`);
    if (chip) chip.checked = true;
  });
}

async function deliver(data, subject, message) {
  const response = await fetch(CONFIG.formEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: CONFIG.formKey,
      from_name: 'SWD website',
      name: data.name,
      email: data.email,
      subject,
      message
    })
  });
  const result = await response.json();
  if (!response.ok || result.success === false) throw new Error(`Form service answered ${response.status}`);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  formError.textContent = '';
  const wrong = fields.filter(input => !check(input));
  if (wrong.length) {
    formError.textContent = t('e.sum');
    wrong[0].focus();
    return;
  }

  const data = readForm();
  const scope = SERVICES.filter(s => data.scope.includes(s.id))
    .map(s => s[lang][0])
    .join(', ');
  const message = ['name', 'company', 'email', 'phone', 'project', 'due', 'scope', 'plans', 'notes']
    .map(key => [t(`f.${key}`), key === 'scope' ? scope : data[key]])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join('\n');
  const subject = `${t('m.subject')}: ${data.project} (${data.company})`;
  const sent = Boolean(CONFIG.formKey);

  if (sent) {
    send.disabled = true;
    send.textContent = t('f.sending');
    try {
      await deliver(data, subject, message);
    } catch {
      formError.textContent = `${t('e.net')} ${CONFIG.email}.`;
      return;
    } finally {
      send.disabled = false;
      send.textContent = t('f.send');
    }
  }

  const mail = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  $('#doneTitle').textContent = t(sent ? 'done.sent' : 'done.ready');
  $('#doneText').textContent = t(sent ? 'done.sentText' : 'done.readyText');
  $('#doneBody').textContent = message;
  $('#doneMail').href = mail;
  $('#doneActions').hidden = sent;
  form.hidden = true;
  done.hidden = false;
  done.focus();
  if (sent) {
    form.reset();
    remember(session, 'swd-bid', null);
  } else {
    location.href = mail;
  }
});

$('#doneBack').addEventListener('click', () => {
  done.hidden = true;
  form.hidden = false;
  $('#f-name').focus();
});

$('#doneCopy').addEventListener('click', async e => {
  const button = e.currentTarget;
  const text = $('#doneBody');
  try {
    await navigator.clipboard.writeText(text.textContent);
  } catch {
    getSelection().selectAllChildren(text);
    document.execCommand('copy');
  }
  button.textContent = t('done.copied');
  setTimeout(() => (button.textContent = t('done.copy')), 1800);
});

// Start

$('#year').textContent = new Date().getFullYear();
openProject(0);
setLang(new URLSearchParams(location.search).get('lang') || remember(local, 'swd-lang') || 'en');
restoreDraft();
const resized = new ResizeObserver(measure);
[stage, steps[0], compare].forEach(el => resized.observe(el));
startPlaza();
