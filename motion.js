/* everything that moves: loading screen, smooth scroll (Lenis), scroll reveals, parallax, quote, hover preview */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) root.classList.add('reduce');

/* ---------- opening transition: the site name appears on a panel, then the panel lifts away ---------- */
export function loader(cfg, ready) {
  const el = $('#loader');
  const skip = !cfg.loader || reduce || (cfg.loaderOncePerSession && sessionStorage.getItem('ld'));
  const finish = () => { root.classList.remove('loading'); root.classList.add('ready'); };
  if (skip) { el.remove(); finish(); return Promise.resolve(); }
  try { sessionStorage.setItem('ld', '1'); } catch (e) {}
  requestAnimationFrame(() => el.classList.add('show'));
  const t0 = performance.now();
  return Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]).then(() => new Promise((resolve) => {
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(finish, 380);
      setTimeout(() => { el.remove(); resolve(); }, 1200);
    }, Math.max(0, cfg.loaderMs - (performance.now() - t0)));
  }));
}

/* ---------- page transition: a panel with a name slides up, the new view appears behind it, then the panel lifts away ---------- */
let curtainBusy = false;
export const busy = () => curtainBusy;
export function curtain(label, mid, hold = 800) {
  if (reduce) { mid(); return; }
  const el = $('#curtain');
  curtainBusy = true;
  $('#cu-name').textContent = label;
  el.classList.remove('lift', 'cover'); void el.offsetWidth;
  el.classList.add('cover');
  setTimeout(() => {
    mid();
    requestAnimationFrame(() => el.classList.add('lift'));
    setTimeout(() => { el.classList.remove('cover', 'lift'); curtainBusy = false; }, 950);
  }, hold);
}

/* ---------- smooth scroll ---------- */
const listeners = new Set();
export const onScroll = (fn) => listeners.add(fn);
let lenis = null;
export function smooth(on) {
  const tick = () => listeners.forEach((f) => f(window.scrollY));
  if (on && !reduce && window.Lenis) {
    try {
      lenis = new window.Lenis({ autoRaf: true, lerp: 0.1, smoothWheel: true, anchors: false });
      lenis.on('scroll', tick);
      return lenis;
    } catch (e) { lenis = null; }
  }
  addEventListener('scroll', tick, { passive: true });
  return null;
}
export function jump(y) { if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y); }
export const stopScroll = () => lenis && lenis.stop();
export const startScroll = () => lenis && lenis.start();
export function scrollToEl(el, offset = -72) {
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: reduce ? 'auto' : 'smooth' });
}

/* ---------- reveal on scroll ---------- */
let io = null;
export function reveal(enabled, scope = document) {
  const els = $$('[data-reveal]', scope);
  if (!enabled || reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  io = io || new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => { if (!e.classList.contains('in')) io.observe(e); });
}

/* ---------- parallax: the hero photo and the portrait drift as you scroll ---------- */
export function parallax(enabled) {
  if (!enabled || reduce) return;
  const media = $('.hero-media'), hero = $('#hero'), port = $('.portrait-in');
  onScroll((y) => {
    if (media && y < hero.offsetHeight * 1.2) media.style.transform = `translate3d(0,${(y * 0.22).toFixed(1)}px,0)`;
    if (port) {
      const r = port.parentElement.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) port.style.transform = `translate3d(0,${(((r.top + r.height / 2) - innerHeight / 2) * -0.06).toFixed(1)}px,0)`;
    }
  });
}

/* ---------- header slides away when you scroll down, back when you scroll up ---------- */
export function header(el) {
  let last = 0;
  onScroll((y) => {
    el.classList.toggle('solid', y > 40);
    if (!el.classList.contains('menu-open')) el.classList.toggle('hide', y > 160 && y > last + 4 ? true : y < last - 4 ? false : el.classList.contains('hide'));
    last = y;
  });
}

/* ---------- the quote: words light up one by one as you scroll through it ---------- */
export function quote(enabled) {
  const q = $('#quote'); if (!q) return;
  const ws = $$('.mw', q);
  if (!enabled || reduce) { ws.forEach((w) => (w.style.opacity = 1)); return; }
  const update = () => {
    const r = q.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    ws.forEach((w, i) => { w.style.opacity = (0.16 + 0.84 * Math.min(1, Math.max(0, p * (ws.length + 3) - i))).toFixed(2); });
  };
  onScroll(update); update(); addEventListener('resize', update);
}

/* ---------- a small dot follows the pointer (mouse only) and grows over links ---------- */
export function cursor(enabled) {
  if (!enabled || reduce || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const dot = $('#cursor');
  let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
  const loop = () => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; dot.style.transform = `translate3d(${cx}px,${cy}px,0)`; raf = requestAnimationFrame(loop); };
  document.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!raf) { cx = x; cy = y; loop(); }
    dot.classList.add('on');
    dot.classList.toggle('big', !!e.target.closest('a,button,[data-photo]'));
  });
  document.addEventListener('pointerleave', () => dot.classList.remove('on'));
}
