/* The gallery. Three layouts for the same photos, and they fly between each other:
   ring  : plates stand in a 3D ring that turns as you scroll, drag or flick. It leans with your speed and tilts toward the pointer.
   wall  : columns of photos that drift at different speeds as you scroll.
   sheet : a contact sheet with the photos at their natural shapes. */
import { img, esc, pad } from './renderers.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (i, n) => ((i % n) + n) % n;
const VIEWS = [['ring', 'Ring'], ['wall', 'Wall'], ['sheet', 'Sheet']];
const SPEEDS = [0.14, -0.09, 0.2, -0.12];

export function createGallery({ mount, photos, cfg, reduce, jump }) {
  const N = photos.length, SLICE = 360 / N, RATIO = cfg.ratio || 0.8;
  let view = VIEWS.some(([v]) => v === cfg.view) ? cfg.view : 'ring';
  if (reduce && view === 'ring') view = 'wall';

  /* ---------- markup ---------- */
  const digit = () => `<span class="rg__col"><span class="rg__strip">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<i>${n}</i>`).join('')}</span></span>`;
  mount.innerHTML = `<div class="rg" id="rg" data-view="${view}"${cfg.monoGrid ? ' data-mono' : ''} style="--rg-screens:${cfg.ringScreens || 4}">
    <div class="rg__stage" id="rg-stage">
      <div class="rg__head"><div class="list-head mono"><h2 id="gallery-title" class="mono">${esc(cfg.label || 'Gallery')}</h2>
        <div class="rg__views" role="group" aria-label="Gallery layout">${VIEWS.filter(([v]) => !(reduce && v === 'ring')).map(([v, l]) => `<button type="button" class="rg__vbtn" data-v="${v}" aria-pressed="${v === view}">${l}</button>`).join('')}</div>
        <span>${pad(N)} ${esc(cfg.unit || 'frames')}</span></div></div>
      <div class="rg__ring" id="rg-ring" tabindex="0" role="group" aria-label="Photo ring. Scroll to turn it, or use the left and right arrow keys."><div class="rg__spin" id="rg-spin"></div></div>
      <div class="rg__wall" id="rg-wall"></div>
      <ul class="rg__sheet" id="rg-sheet"></ul>
      <div class="rg__hud">
        <div class="rg__meta" aria-hidden="true"><span class="rg__odo">${digit()}${digit()}</span><span class="rg__name mono"><span class="rg__nstrip">${photos.map((p) => `<i>${esc(p.title)}</i>`).join('')}</span></span></div>
        <button type="button" class="rg__drift mono" id="rg-drift" aria-pressed="${!!cfg.drift && !reduce}">Drift</button>
      </div></div></div>`;
  const $ = (s) => mount.querySelector(s);
  const root = $('#rg'), stage = $('#rg-stage'), head = $('.rg__head'), ringEl = $('#rg-ring'), spin = $('#rg-spin'), wallEl = $('#rg-wall'), sheetEl = $('#rg-sheet');
  const strips = [...mount.querySelectorAll('.rg__strip')], nameStrip = $('.rg__nstrip'), driftBtn = $('#rg-drift');
  const cards = photos.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'rg__card'; b.dataset.photo = `gallery:${i}`; b.setAttribute('aria-label', `View ${p.title}`);
    b.innerHTML = img(p, '(min-width:900px) 26vw, 60vw') + `<span class="rg__tag">${pad(i + 1)}</span>`;
    return b;
  });
  const items = photos.map(() => { const d = document.createElement('div'); d.className = 'rg__item'; spin.appendChild(d); return d; });
  const ar = (p) => (p.w && p.h ? (p.w / p.h).toFixed(4) : '1.5');
  const wallSlots = photos.map((p) => { const l = document.createElement('li'); l.className = 'rg__slot'; l.style.setProperty('--ar', ar(p)); return l; });
  const sheetSlots = photos.map((p) => { const l = document.createElement('li'); l.className = 'rg__slot'; l.style.setProperty('--ar', ar(p)); sheetEl.appendChild(l); return l; });
  let colN = 0; const cols = [], colY = [0, 0, 0, 0];
  function layoutWall() {
    const n = innerWidth > 1100 ? 4 : innerWidth > 700 ? 3 : 2;
    if (n === colN && cols.length) return;
    colN = n; wallEl.innerHTML = ''; cols.length = 0;
    for (let k = 0; k < n; k++) { const ul = document.createElement('ul'); ul.className = 'rg__col'; ul.style.marginTop = `${[0, 70, 24, 96][k]}px`; wallEl.appendChild(ul); cols.push(ul); }
    wallSlots.forEach((s, i) => cols[i % n].appendChild(s));
  }
  function place(v) {
    if (v === 'wall') layoutWall();
    cards.forEach((c, i) => (v === 'ring' ? items : v === 'wall' ? wallSlots : sheetSlots)[i].appendChild(c));
  }
  place(view);

  /* ---------- ring maths ---------- */
  let cw = 0, ch = 0, R = 0;
  function measure() {
    if (view !== 'ring') return;
    const w = stage.clientWidth, h = stage.clientHeight, bottom = 96;
    const top = head.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 16, availH = Math.max(220, h - top - bottom);
    ch = clamp(availH * 0.7, 150, 720); cw = ch * RATIO; R = Math.max(cw * 1.6, Math.min(w * 0.4, cw * 3));
    const cy = top + availH / 2;
    ringEl.style.setProperty('--cy', cy + 'px'); ringEl.style.setProperty('--cw', cw + 'px'); ringEl.style.setProperty('--ch', ch + 'px');
    ringEl.style.perspective = (cfg.perspective || 1700) + 'px'; ringEl.style.perspectiveOrigin = `50% ${cy}px`;
  }
  let angle = 0, offset = 0, vel = 0, lean = 0, prev = 0, dragging = false, frozen = false, active = -1, driftOn = !!cfg.drift && !reduce, tx = 0, ty = 0, px = 0, py = 0;
  const progress = () => { const r = root.getBoundingClientRect(), total = root.offsetHeight - innerHeight; return total > 0 ? clamp(-r.top / total, 0, 1) : 0; };
  function setHud(i) {
    const n = i + 1;
    strips[0].style.transform = `translateY(${-Math.floor(n / 10)}em)`; strips[1].style.transform = `translateY(${-(n % 10)}em)`;
    nameStrip.style.transform = `translateY(${-i * 1.2}em)`;
  }
  function render(t) {
    for (let i = 0; i < N; i++) {
      const aDeg = i * SLICE + angle, a = aDeg * DEG, ca = Math.cos(a), sa = Math.sin(a), aa = mod(aDeg + 180, 360) - 180;
      const x = R * sa, z = R * (ca - 1), y = -(1 - ca) * ch * 0.34 + Math.sin(t / 1000 * 0.9 + i * 1.7) * 6;
      items[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(aa * 0.55).toFixed(2)}deg) rotateZ(${(-lean * 0.6).toFixed(2)}deg)`;
      items[i].style.opacity = (0.28 + 0.72 * Math.pow((ca + 1) / 2, 0.7)).toFixed(2);
    }
    const idx = mod(Math.round(-angle / SLICE), N);
    if (idx !== active) { cards.forEach((c, i) => c.classList.toggle('is-front', i === idx)); active = idx; setHud(idx); }
  }
  const rotateTo = (i) => { const target = -progress() * (N - 1) * SLICE + offset, want = -i * SLICE; offset += ((want - target + 540) % 360) - 180; };

  /* ---------- the loop only runs while the gallery is on screen ---------- */
  let visible = false, raf = 0, last = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000) || 0.016; last = t;
    if (view === 'ring' && !frozen) {
      if (!dragging) { offset += vel * dt; vel *= Math.exp(-3 * dt); if (Math.abs(vel) < 0.4) vel = 0; if (driftOn) offset -= cfg.drift * dt; }
      const target = -progress() * (N - 1) * SLICE + offset;
      angle += (target - angle) * (1 - Math.exp(-(dragging ? 16 : 7) * dt));
      const av = (angle - prev) / dt; prev = angle;   /* how fast the ring is turning, in degrees per second */
      lean += (clamp(av * 0.035, -12, 12) - lean) * (1 - Math.exp(-8 * dt));
      tx += (px - tx) * (1 - Math.exp(-6 * dt)); ty += (py - ty) * (1 - Math.exp(-6 * dt));
      spin.style.transform = `rotateX(${(-ty * 4).toFixed(2)}deg) rotateY(${(tx * 6).toFixed(2)}deg)`;
      render(t);
    } else if (view === 'wall' && !frozen) { updateWall(dt); }
    raf = visible ? requestAnimationFrame(frame) : 0;
  }
  function updateWall(dt, snap) {
    const r = root.getBoundingClientRect(), rel = innerHeight / 2 - (r.top + r.height / 2);
    cols.forEach((c, k) => { const target = rel * SPEEDS[k % 4]; colY[k] += (target - colY[k]) * (snap ? 1 : 1 - Math.exp(-5 * dt)); c.style.transform = `translate3d(0,${colY[k].toFixed(1)}px,0)`; });
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, { rootMargin: '200px 0px' }).observe(root);
  new ResizeObserver(() => { measure(); if (view === 'wall') layoutWall(); }).observe(stage);
  addEventListener('resize', () => { if (view === 'wall') layoutWall(); });
  measure(); render(performance.now());

  /* ---------- drag to turn, click a side plate to bring it round, tilt toward the pointer ---------- */
  let sx = 0, lastX = 0, lastT = 0, moved = 0;
  ringEl.addEventListener('pointerdown', (e) => {
    if (view !== 'ring' || frozen || e.button > 0) return;
    dragging = true; sx = lastX = e.clientX; lastT = performance.now(); moved = 0; vel = 0; ringEl.classList.add('is-dragging');
  });
  addEventListener('pointermove', (e) => {
    if (view === 'ring') { px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2; }
    if (!dragging) return;
    const dx = e.clientX - lastX, now = performance.now(), dtm = Math.max(1, now - lastT);
    offset -= dx * 0.2; vel = (-dx * 0.2) / (dtm / 1000); lastX = e.clientX; lastT = now; moved = Math.abs(e.clientX - sx);
  });
  const end = () => { if (!dragging) return; dragging = false; ringEl.classList.remove('is-dragging'); vel = clamp(vel, -500, 500); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  cards.forEach((c, i) => c.addEventListener('click', (e) => {
    if (moved > 6) { moved = 0; e.preventDefault(); e.stopPropagation(); return; }
    if (view === 'ring' && active !== i) { e.preventDefault(); e.stopPropagation(); rotateTo(i); }
  }));
  ringEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); offset -= SLICE; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); offset += SLICE; }
  });
  driftBtn.addEventListener('click', () => { if (!cfg.drift || reduce) return; driftOn = !driftOn; driftBtn.setAttribute('aria-pressed', driftOn); });

  /* ---------- changing layout: ghost copies of the photos fly to their new places ---------- */
  let busy = false;
  const buttons = [...mount.querySelectorAll('.rg__vbtn')];
  function setView(next) {
    if (next === view || busy || !VIEWS.some(([v]) => v === next)) return Promise.resolve();
    const mark = () => buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === next));
    if (reduce) { view = next; root.dataset.view = next; mark(); place(next); return Promise.resolve(); }
    busy = true; frozen = true;
    const top = root.getBoundingClientRect().top + scrollY;
    if (Math.abs(scrollY - top) > 2) jump(top);
    const first = cards.map((c) => c.getBoundingClientRect());
    const layer = document.createElement('div'); layer.className = 'rg__ghosts'; document.body.appendChild(layer);
    const ghosts = cards.map((c, i) => {
      const f = first[i], g = document.createElement('div');
      g.className = 'rg__ghost'; g.style.cssText = `left:${f.left}px;top:${f.top}px;width:${f.width}px;height:${f.height}px`;
      const im = c.querySelector('img'); if (im) g.appendChild(im.cloneNode(false));
      layer.appendChild(g); return g;
    });
    view = next; root.dataset.view = next; mark(); place(next);
    if (next === 'ring') { angle = 0; prev = 0; offset = 0; vel = 0; lean = 0; measure(); render(performance.now()); }
    if (next === 'wall') { colY.fill(0); updateWall(0, true); }
    cards.forEach((c) => { c.style.visibility = 'hidden'; });
    const last = cards.map((c) => c.getBoundingClientRect());
    const anims = ghosts.map((g, i) => {
      const f = first[i], l = last[i];
      if (!l.width || !f.width) return Promise.resolve();
      return g.animate([{ transformOrigin: 'top left', transform: 'none' }, { transformOrigin: 'top left', transform: `translate(${l.left - f.left}px,${l.top - f.top}px) scale(${l.width / f.width},${l.height / f.height})` }],
        { duration: 1000, delay: Math.min(i, 14) * 30, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }).finished.catch(() => {});
    });
    return Promise.all(anims).then(() => { cards.forEach((c) => { c.style.visibility = ''; }); layer.remove(); busy = false; frozen = false; });
  }
  buttons.forEach((b) => b.addEventListener('click', () => setView(b.dataset.v)));

  /* ---------- first appearance: the plates are revealed one after another ---------- */
  if (!reduce) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      cards.forEach((c, i) => c.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1300, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    }, { threshold: 0.15 });
    io.observe(stage);
  }
  return { setView, get view() { return view; } };
}
