import { THEME, MOTION, SITE, NAV, STATUS, WORK, GALLERY, CONTACT } from './grace.js';
import { norm, plain, dialogTile, esc } from './renderers.js';
import * as fx from './motion.js';
import { status } from './extras.js';
import { PAGES } from './pages.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const page = document.body.dataset.page || 'home';
const BASE = new URL('./', import.meta.url).href;
const clean = (p) => p.replace(/index\.html$/, '');
const labelFor = (path) => { const hit = NAV.find(([, h]) => clean(new URL(h, BASE).pathname) === clean(path)); return hit ? hit[0] : SITE.name; };

/* ---------- colours from grace.js ---------- */
root.style.setProperty('--bg', THEME.background); root.style.setProperty('--ink', THEME.text); root.style.setProperty('--highlight', THEME.highlight);
const metaTheme = document.querySelector('meta[name=theme-color]'); if (metaTheme) metaTheme.content = THEME.background;

/* ---------- the shell every page shares ---------- */
$('#root').innerHTML = `
  <a class="skip" href="#top">Skip to content</a>
  <div class="status mono" id="status" aria-label="Site status"></div>
  <a class="brand" id="brand" href="./"></a>
  <nav class="pill" id="pill" aria-label="Primary"></nav>
  <main id="top"></main>
  <div class="overlay project" id="project" role="dialog" aria-modal="true" aria-labelledby="p-title" hidden data-lenis-prevent>
    <div class="p-head">
      <div><p class="eyebrow" id="p-meta"></p><h2 id="p-title"></h2><p class="sub" id="p-desc"></p></div>
      <button type="button" class="btn" id="p-close">Close <span aria-hidden="true">✕</span></button>
    </div>
    <ul class="masonry" id="p-grid"></ul>
  </div>
  <div class="overlay viewer" id="viewer" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden data-lenis-prevent>
    <div class="v-stage" id="v-stage"><img id="v-img" alt=""></div>
    <div class="v-bar">
      <p id="v-cap" aria-live="polite"></p>
      <div class="v-btns">
        <button type="button" class="btn" data-v="prev" aria-label="Previous photo">← Prev</button>
        <button type="button" class="btn" data-v="next" aria-label="Next photo">Next →</button>
        <button type="button" class="btn" data-v="close">Close <span aria-hidden="true">✕</span></button>
      </div>
    </div>
  </div>
  <div id="curtain" aria-hidden="true"><span class="ld-name" id="cu-name"></span></div>`;
$('#brand').textContent = SITE.name;
status(STATUS, CONTACT.onAir, $('#status'));

/* ---------- the pill menu: a highlight slides to the link you point at ---------- */
const pill = $('#pill');
pill.innerHTML = NAV.map(([l, h]) => `<a href="${esc(h)}">${esc(l)}</a>`).join('') + '<i class="pill__bg" id="pill-bg" aria-hidden="true"></i>';
const links = [...pill.querySelectorAll('a')], pillBg = $('#pill-bg');
links.forEach((a) => { if (clean(new URL(a.getAttribute('href'), BASE).pathname) === clean(location.pathname)) a.setAttribute('aria-current', 'page'); });
const here = () => pill.querySelector('[aria-current]');
const moveBg = (a) => { if (!a) { pillBg.classList.remove('on'); return; } pill.style.setProperty('--bx', `${a.offsetLeft}px`); pill.style.setProperty('--bw', `${a.offsetWidth}px`); pillBg.classList.add('on'); };
links.forEach((a) => { a.addEventListener('pointerenter', () => moveBg(a)); a.addEventListener('focus', () => moveBg(a)); });
pill.addEventListener('pointerleave', () => moveBg(here())); pill.addEventListener('focusout', () => moveBg(here()));
addEventListener('resize', () => moveBg(here())); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => moveBg(here())); moveBg(here());

/* ---------- build this page ---------- */
const photos = GALLERY.photos.map(norm);
const projects = WORK.projects.map((pr) => ({ ...pr, photos: pr.photos.map(norm) }));
const state = {};
const ctx = { main: $('#top'), photos, projects, fx, MOTION, reduce: fx.reduce, state };
const result = (PAGES[page] || PAGES.home)(ctx) || {};

/* ---------- opening transition: the site name the first time, the page name when moving between pages ---------- */
const arrived = (() => { try { const v = sessionStorage.getItem('pt'); sessionStorage.removeItem('pt'); return v; } catch (e) { return null; } })();
const nav0 = performance.getEntriesByType('navigation')[0];
const quick = !!arrived || (nav0 && nav0.type === 'back_forward');
$('#ld-name').textContent = quick ? arrived || labelFor(location.pathname) : SITE.name;
const ready = Promise.all([result.ready || Promise.resolve(), document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()]);
const lenis = fx.smooth(MOTION.smoothScroll);
fx.loader({ ...MOTION, loaderMs: quick ? 550 : MOTION.loaderMs }, ready);
fx.reveal(MOTION.reveal);

/* ---------- moving between pages: a panel with the page name sweeps across ---------- */
function leave(url, label) {
  if (fx.reduce) { location.href = url; return; }
  const cu = $('#curtain'); $('#cu-name').textContent = label;
  cu.classList.remove('lift'); cu.classList.add('cover');
  try { sessionStorage.setItem('pt', label); } catch (e) { /* private mode */ }
  setTimeout(() => { location.href = url; }, 750);
}
addEventListener('pageshow', (e) => { if (e.persisted) $('#curtain').classList.remove('cover', 'lift'); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  const h = a.getAttribute('href');
  if (h === '#top') { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: 1.2 }) : scrollTo({ top: 0, behavior: fx.reduce ? 'auto' : 'smooth' }); return; }
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.protocol === 'mailto:') return;
  if (clean(u.pathname) === clean(location.pathname)) return;   /* same page (for example #work/ducks): the browser handles it */
  e.preventDefault();
  leave(u.href, labelFor(u.pathname));
});

/* ---------- project view and photo viewer: plain full-screen layers, so the transition panel can sit above them ---------- */
const projectEl = $('#project'), viewer = $('#viewer'), vImg = $('#v-img'), vCap = $('#v-cap');
const behind = [...document.querySelectorAll('#status, #brand, #pill, main')];
function sync() {   /* everything behind the open layer is locked: no scrolling, no tabbing */
  const v = !viewer.hidden, p = !projectEl.hidden, any = v || p;
  root.classList.toggle('overlay-open', any);
  behind.forEach((el) => { el.inert = any; });
  projectEl.inert = v;
  any ? fx.stopScroll() : fx.startScroll();
}
function showLayer(el) { el.hidden = false; sync(); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); }

/* photo viewer: a circle grows out of the photo you clicked, and shrinks back into it when you close */
let list = [], idx = 0, viewerFrom = null, viewerWhich = null, token = 0, closing = false;
const loadImg = (src) => { const im = new Image(); im.src = src; return im.decode().catch(() => {}); };
function caption() {
  const p = list[idx];
  vCap.textContent = [`${idx + 1} / ${list.length}`, p.title, p.exif, p.date].filter(Boolean).join(' · ');
  viewer.querySelectorAll('[data-v=prev],[data-v=next]').forEach((b) => (b.hidden = list.length < 2));
}
function setPhoto() {
  const p = list[idx], t = ++token;
  caption(); vImg.style.opacity = 0;
  loadImg(p.full).then(() => { if (t !== token) return; vImg.src = p.full; vImg.alt = p.alt || p.title; vImg.style.opacity = 1; });
  [1, -1].forEach((d) => { const n = list[(idx + d + list.length) % list.length]; if (n) loadImg(n.full); });
}
const centreOf = (el) => { const r = (el.querySelector('img') || el).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
function wipe(cx, cy, reverse) {
  const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)), k = [`circle(0px at ${cx}px ${cy}px)`, `circle(${R}px at ${cx}px ${cy}px)`];
  return viewer.animate({ clipPath: reverse ? k.slice().reverse() : k }, { duration: 750, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }).finished;
}
function openViewer(items, i, from, which) {
  if (closing) return;
  list = items; idx = i; viewerFrom = from || null; viewerWhich = which || null;
  viewer.hidden = false; viewer.classList.add('on'); sync(); setPhoto();
  if (from && !fx.reduce) { const [cx, cy] = centreOf(from); wipe(cx, cy, false).then(() => viewer.getAnimations().forEach((an) => an.cancel())).catch(() => {}); }
  else if (!fx.reduce) viewer.animate({ opacity: [0, 1] }, { duration: 400 });
  setTimeout(() => viewer.querySelector('[data-v=close]').focus(), 60);
}
function closeViewer() {
  if (viewer.hidden || closing) return;
  closing = true; token++;
  const tile = viewerWhich && document.querySelector(`[data-photo="${viewerWhich}:${idx}"]`);
  const c = tile ? centreOf(tile) : null, onScreen = c && c[2].width && c[2].bottom > 0 && c[2].top < innerHeight && c[2].right > 0 && c[2].left < innerWidth;
  const done = () => {
    viewer.getAnimations().forEach((an) => an.cancel());
    viewer.hidden = true; viewer.classList.remove('on'); vImg.removeAttribute('src'); vImg.alt = ''; closing = false; sync();
    if (viewerFrom && document.contains(viewerFrom)) viewerFrom.focus({ preventScroll: true });
  };
  if (onScreen && !fx.reduce) wipe(c[0], c[1], true).then(done).catch(done);
  else if (!fx.reduce) viewer.animate({ opacity: [1, 0] }, { duration: 350, fill: 'forwards' }).finished.then(done).catch(done);
  else done();
}
const step = (d) => { idx = (idx + d + list.length) % list.length; setPhoto(); };
viewer.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (b) { b.dataset.v === 'prev' ? step(-1) : b.dataset.v === 'next' ? step(1) : closeViewer(); return; }
  if (e.target === viewer || e.target.id === 'v-stage') closeViewer();
});
let sx = null;
vImg.addEventListener('pointerdown', (e) => { sx = e.clientX; });
vImg.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50 && list.length > 1) step(e.clientX < sx ? 1 : -1); sx = null; });
addEventListener('keydown', (e) => {
  if (!viewer.hidden) { if (e.key === 'Escape') closeViewer(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }
  else if (!projectEl.hidden && e.key === 'Escape') closeProject();
});

let currentProject = null, projectFrom = null;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-photo]');
  if (!b) return;
  const [which, i] = b.dataset.photo.split(':');
  const items = which === 'gallery' ? photos : which === 'home' ? state.homeList : currentProject.photos;
  openViewer(items, Number(i), b, which);
});

/* project pages (#work/ducks), so a series can be shared. A name panel sweeps across when one opens. */
function fillProject(pr) {
  currentProject = pr;
  $('#p-meta').textContent = `${pr.photos.length} ${WORK.countLabel || 'frames'} · ${pr.location} · ${pr.year}`;
  $('#p-title').textContent = plain(pr.title);
  $('#p-desc').textContent = pr.desc;
  $('#p-grid').innerHTML = pr.photos.map((p, i) => dialogTile(p, i)).join('');
  projectEl.scrollTop = 0;
  showLayer(projectEl);
  setTimeout(() => $('#p-close').focus({ preventScroll: true }), 80);
}
function openProject(pr, animate) {
  if (!projectEl.hidden || fx.busy()) return;
  projectFrom = document.activeElement;
  animate ? fx.curtain(plain(pr.title), () => fillProject(pr)) : fillProject(pr);
}
function closeProject() {
  if (projectEl.hidden || fx.busy()) return;
  if (location.hash.startsWith('#work/')) history.replaceState(null, '', location.pathname + location.search);
  fx.curtain(WORK.label, () => {
    projectEl.classList.remove('on'); projectEl.hidden = true; sync();
    if (projectFrom && document.contains(projectFrom)) projectFrom.focus({ preventScroll: true });
  }, 500);
}
function route(animate) {
  const m = location.hash.match(/^#work\/([\w-]+)/), pr = m && projects.find((p) => p.id === m[1]);
  if (pr) openProject(pr, animate); else if (!projectEl.hidden) closeProject();
}
$('#p-close').addEventListener('click', closeProject);
addEventListener('hashchange', () => route(true));
route(false);
