/* What each page shows: the scrolling home, projects (film strips), gallery, about and contact */
import { HOME, WORK, GALLERY, ABOUT, CONTACT, MANIFESTO, SITE, NAV, STATUS } from './grace.js';
import { esc, pad, hl, plain, norm, img, words, manifesto as manifestoHTML } from './renderers.js';
import { createGallery } from './ring.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (v, n) => ((v % n) + n) % n;
const ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const lookup = (photos, projects) => { const m = new Map(); [...photos, ...projects.flatMap((p) => p.photos)].forEach((p) => m.set(p.src, p)); return m; };

export function footer() {
  const links = [...NAV.map(([l, h]) => `<a href="${esc(h)}">${esc(l)}</a>`), `<a href="mailto:${esc(SITE.email)}">Email</a>`].join('');
  return `<footer class="site-footer"><div class="wrap sf"><span class="mono">© ${new Date().getFullYear()} ${esc(CONTACT.footer)}</span><nav class="sf__links mono" aria-label="Footer">${links}</nav></div></footer>`;
}

/* ---------- home: scroll through photos. Left: a photo from the gallery. Middle: its details. Right: the project it belongs to. ---------- */
function home(ctx) {
  const { main, photos, projects, reduce } = ctx, byId = lookup(photos, projects);
  const items = HOME.showcase.map((s) => ({ ...s, p: byId.get(s.photo), pr: s.project ? projects.find((x) => x.id === s.project) : null })).filter((s) => s.p);
  const N = items.length;
  ctx.state.homeList = items.map((s) => s.p);
  const ring = '<svg class="loose__ico" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="50" cy="52" rx="38" ry="22"/><ellipse cx="50" cy="52" rx="24" ry="13" opacity=".6"/><circle cx="50" cy="52" r="4" fill="currentColor"/></svg>';
  const cards = items.map((s, i) => `<button type="button" class="sc__card" data-photo="home:${i}" aria-label="View ${esc(s.title)}">${img(s.p, '(min-width:900px) 40vw, 80vw', i === 0)}</button>`).join('');
  const infos = items.map((s, i) => {
    const href = s.pr ? `projects/#work/${esc(s.pr.id)}` : 'gallery/';
    return `<div class="sc__info"><p class="mono">N°${pad(i + 1)} / ${pad(N)}</p><h2>${esc(s.title)}</h2>
      <p class="sc__chips"><span class="chip2">${s.pr ? 'IN/' + esc(plain(s.pr.title)) : 'IN/GALLERY'}</span><span class="chip2">${esc(s.tag || '')}</span></p>
      <p class="sc__btns"><a class="btn solid" href="${href}">${esc(s.pr ? HOME.viewProject : HOME.viewGallery)}</a><a class="btn" href="${esc(SITE.clients)}" target="_blank" rel="noopener">${esc(HOME.clients)} <span aria-hidden="true">↗</span></a></p></div>`;
  }).join('');
  const tiles = items.map((s) => {
    if (s.pr) { const c = norm(s.pr.cover); return `<a class="sc__proj" href="projects/#work/${esc(s.pr.id)}" tabindex="-1" aria-hidden="true">${img({ ...c, alt: '' }, '(min-width:900px) 18vw, 40vw')}<span class="mono">${esc(plain(s.pr.title))}</span></a>`; }
    return `<a class="sc__proj loose" href="gallery/" tabindex="-1" aria-hidden="true">${ring}<span class="mono">${esc(HOME.viewGallery)}</span></a>`;
  }).join('');
  const decor = [0, 1, 2, 3].map((k) => `<span class="sc__tile t${k}"><img src="${esc(items[(2 + k * 2) % N].p.thumb)}" alt="" decoding="async"></span>`).join('');
  main.innerHTML = `<section class="showcase" id="showcase" style="--n:${reduce ? 1 : N}" aria-label="Selected photos"><h1 class="vh">${esc(HOME.title)}</h1>
    <div class="sc__stage"><div class="sc__decor" aria-hidden="true">${decor}</div>
      <div class="sc__layer sc__left">${cards}</div><div class="sc__layer sc__mid">${infos}</div><div class="sc__layer sc__right">${tiles}</div>
      <p class="sc__hint mono" aria-hidden="true">${esc(HOME.scrollHint)} ↓</p></div></section>${footer()}`;
  if (reduce) { $$('.sc__card,.sc__info,.sc__proj', main).forEach((el, i) => { if (i % N) el.hidden = true; }); return {}; }
  const root = $('#showcase'), cardEls = $$('.sc__card', root), infoEls = $$('.sc__info', root), projEls = $$('.sc__proj', root), tileEls = $$('.sc__tile', root), tileImgs = tileEls.map((t) => $('img', t)), hint = $('.sc__hint', root);
  const ROT = [-28, 36, 20, -34];
  let fs = 0, px = 0, py = 0, tpx = 0, tpy = 0, shown = -1, vis = true, last = performance.now();
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { tpx = (e.clientX / innerWidth - 0.5) * 2; tpy = (e.clientY / innerHeight - 0.5) * 2; });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '100px' }).observe(root);
  (function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000) || 0.016; last = t;
    if (vis) {
      const r = root.getBoundingClientRect(), vh = innerHeight, f = clamp(-r.top / (vh * 0.8), 0, N - 1);
      fs += (f - fs) * (1 - Math.exp(-9 * dt)); px += (tpx - px) * (1 - Math.exp(-5 * dt)); py += (tpy - py) * (1 - Math.exp(-5 * dt));
      for (let i = 0; i < N; i++) {
        const d = i - fs, ad = Math.abs(d), on = ad < 1.15, o = clamp(1 - ad * 1.15, 0, 1);
        const c = cardEls[i], n = infoEls[i], p = projEls[i];
        c.style.visibility = n.style.visibility = p.style.visibility = on ? '' : 'hidden';
        if (!on) continue;
        c.style.opacity = o; c.style.transform = `translate3d(${(-px * 10).toFixed(1)}px,${(d * vh * 0.62).toFixed(1)}px,${(-ad * 120).toFixed(0)}px) rotateZ(${(-3 - d * 7).toFixed(2)}deg) rotateY(${(8 + px * 5).toFixed(2)}deg) rotateX(${(-py * 3).toFixed(2)}deg) scale(${(1 - ad * 0.1).toFixed(3)})`;
        n.style.opacity = clamp(1 - ad * 1.9, 0, 1); n.style.transform = `translate(-50%,calc(-50% + ${(d * -34).toFixed(1)}px))`; n.style.filter = ad > 0.02 ? `blur(${(ad * 5).toFixed(1)}px)` : '';
        p.style.opacity = o; p.style.transform = `translate3d(${(px * 12).toFixed(1)}px,${(-d * vh * 0.62).toFixed(1)}px,0) rotateZ(${(6 + d * 10).toFixed(2)}deg) rotateY(${(-12 + px * 6).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg)`;
      }
      tileEls.forEach((el, k) => { el.style.transform = `translate3d(${(px * (8 + k * 4)).toFixed(1)}px,${(-fs * (18 + k * 7) + py * 8).toFixed(1)}px,0) rotate(${(ROT[k] + fs * (k % 2 ? 2.5 : -2.5)).toFixed(2)}deg)`; });
      const idx = Math.round(fs);
      if (idx !== shown) {
        shown = idx;
        tileImgs.forEach((im, k) => { const s = items[(idx + 2 + k * 2) % N].p.thumb; if (!im.src.endsWith(s)) { im.src = s; im.parentElement.animate([{ opacity: 0.2, scale: 0.92 }, { opacity: 1, scale: 1 }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }); } });
      }
      hint.style.opacity = fs < 0.15 ? 1 : 0;
    }
    requestAnimationFrame(frame);
  })(last);
  return { ready: cardEls[0].querySelector('img').decode ? cardEls[0].querySelector('img').decode().catch(() => {}) : Promise.resolve() };
}

/* ---------- projects: one film strip per project; scrolling runs the strips in opposite directions ---------- */
function projectsPage(ctx) {
  const { main, projects, reduce } = ctx;
  const strips = projects.map((pr, i) => {
    const set = pr.photos.map((p) => `<span class="reel__f">${img(p, '320px')}</span>`).join('');
    return `<a class="reel" href="projects/#work/${esc(pr.id)}" aria-label="${esc(plain(pr.title))}, ${pr.photos.length} ${esc(WORK.countLabel || 'frames')}">
      <span class="reel__strip"><span class="reel__track"><span class="reel__set">${set}</span><span class="reel__set" aria-hidden="true">${set}</span></span></span>
      <span class="reel__label"><span class="mono">(${pad(i + 1)})</span><span class="reel__title">${hl(pr.title)}</span><span class="mono">${pr.photos.length} ${esc(WORK.countLabel || 'frames')} · ${esc(pr.location)} · ${esc(pr.year)}</span></span></a>`;
  }).join('');
  main.innerHTML = `<section class="reels" id="reels" aria-labelledby="work-title" style="--n:${projects.length};--reel-screens:${WORK.reelScreens || 3}"><div class="reels__stage">
      <div class="reels__head"><div class="list-head mono"><h2 id="work-title" class="mono">${esc(WORK.label)}</h2><button type="button" class="rg__drift mono" id="reel-drift" aria-pressed="${!reduce}">Drift</button><span>${pad(projects.length)} ${esc(WORK.unit)}</span></div></div>
      <div class="reels__rows">${strips}</div></div></section>${footer()}`;
  if (reduce) return {};
  const root = $('#reels'), stage = $('.reels__stage', root), rows = $$('.reel', root), tracks = rows.map((r) => $('.reel__track', r)), sets = rows.map((r) => $('.reel__set', r));
  let hover = -1, idle = 0, drift = true, vis = true, last = performance.now(), setW = [];
  const measure = () => { setW = sets.map((s) => s.getBoundingClientRect().width); };
  rows.forEach((r, k) => { r.addEventListener('pointerenter', () => { hover = k; }); r.addEventListener('pointerleave', () => { hover = -1; }); r.addEventListener('focus', () => { hover = k; }); r.addEventListener('blur', () => { hover = -1; }); });
  $('#reel-drift').addEventListener('click', (e) => { drift = !drift; e.currentTarget.setAttribute('aria-pressed', drift); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '200px' }).observe(root);
  new ResizeObserver(measure).observe(stage); measure();
  const speed = (WORK.drift == null ? 28 : WORK.drift);
  (function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000) || 0.016; last = t;
    if (vis) {
      const r = root.getBoundingClientRect(), total = root.offsetHeight - innerHeight, p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
      if (drift) idle += speed * dt * (hover >= 0 ? 0.15 : 1);
      tracks.forEach((tr, k) => { if (!setW[k]) return; const m = mod(p * total * 1.1 + idle + k * 90, setW[k]); tr.style.transform = `translate3d(${k % 2 ? m - setW[k] : -m}px,0,0)`; });
    }
    requestAnimationFrame(frame);
  })(last);
  return {};
}

/* ---------- gallery ---------- */
function galleryPage(ctx) {
  const { main, photos, reduce } = ctx;
  main.innerHTML = `<div id="rg-mount"></div>${footer()}`;
  const want = new URLSearchParams(location.search).get('view');
  ctx.gallery = createGallery({ mount: $('#rg-mount'), photos, cfg: { ...GALLERY, view: ['ring', 'wall', 'sheet'].includes(want) ? want : GALLERY.view }, reduce, jump: ctx.fx.jump });
  return {};
}

/* ---------- about ---------- */
function aboutPage(ctx) {
  const { main, photos, projects, reduce } = ctx, byId = lookup(photos, projects);
  const po = norm({ ...ABOUT.portrait, thumb: ABOUT.portrait.thumb || `images/${ABOUT.portrait.src}.webp` });
  const tiles = ABOUT.tiles.map((s) => byId.get(s)).filter(Boolean).map((p, i) => `<span class="ab__tile at${i}">${img({ ...p, alt: '' }, '24vw')}</span>`).join('');
  const strip = ABOUT.words.map((w) => `<span>${esc(w)}</span><i>✦</i>`).join('');
  const shoot = ABOUT.shoot.map((s, i) => {
    const p = byId.get(s.photo), src = s.thumb || (p && p.thumb) || '';
    return `<li data-reveal style="--d:${i * 0.08}s"><div class="row ab__row"><span class="r-num mono">(${pad(i + 1)})</span><span class="r-title">${esc(s.label)}</span>
      <span class="r-thumb"><span class="fan"><span class="fi fi0"><img src="${esc(src)}" alt="" loading="lazy" decoding="async"></span></span></span><span class="r-meta mono"><span>${esc(s.note)}</span></span><span class="r-go" aria-hidden="true"></span></div></li>`;
  }).join('');
  main.innerHTML = `<section class="page-pad ab__top"><div class="wrap">
      <p class="eyebrow" data-reveal>${esc(ABOUT.label)}</p><h1 class="page-title" data-reveal>${hl(ABOUT.title)}</h1><div class="ab__tiles" aria-hidden="true">${tiles}</div></div></section>
    <section class="ab__marquee" aria-hidden="true"><div class="ab__track" id="ab-track">${strip.repeat(4)}</div></section>
    <section class="ab__body"><div class="wrap ab__grid">
      <div class="ab__side"><div class="ab__sticky"><figure class="ab__frame" data-reveal><div class="ab__ph"><div class="ab__ph-in" id="ab-ph">${img(po, '(min-width:900px) 34vw, 80vw')}</div></div><i></i><i></i><i></i><i></i></figure>
        <p class="mono ab__cap">${esc(ABOUT.based)} · <b id="ab-time"></b></p></div></div>
      <div class="ab__text"><p class="ab__lede" id="ab-lede" aria-label="${esc(ABOUT.lede)}"><span aria-hidden="true">${words(ABOUT.lede, 'dim')}</span></p>
        <h2 class="mono ab__h" data-reveal>What I shoot</h2><ul class="rows">${shoot}</ul>
        <h2 class="mono ab__h" data-reveal>Gear</h2><dl class="ab__gear" data-reveal>${ABOUT.gear.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div></section>
    <section class="manifesto" aria-label="Manifesto">${manifestoHTML(MANIFESTO)}</section>${footer()}`;
  ctx.fx.quote(ctx.MOTION.reveal);
  const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: STATUS.timezone || 'Australia/Adelaide', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const clock = () => { $('#ab-time').textContent = fmt.format(new Date()); }; clock(); setInterval(clock, 30000);
  const ws = $$('.mw', $('#ab-lede'));
  if (reduce) { ws.forEach((w) => { w.style.opacity = 1; }); return {}; }
  const lede = $('#ab-lede'), ph = $('#ab-ph'), tilesEl = $$('.ab__tile'), track = $('#ab-track');
  let x = 0, lastY = scrollY, last = performance.now(), W = 0;
  const light = () => { const r = lede.getBoundingClientRect(), p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1); ws.forEach((w, i) => { w.style.opacity = (0.16 + 0.84 * clamp(p * (ws.length + 3) - i, 0, 1)).toFixed(2); }); };
  ctx.fx.onScroll(() => {
    light();
    const pr = ph.parentElement.getBoundingClientRect();
    ph.style.transform = `translate3d(0,${((innerHeight / 2 - (pr.top + pr.height / 2)) * -0.08).toFixed(1)}px,0) scale(1.12)`;
    tilesEl.forEach((t, k) => { t.style.setProperty('--ty', `${(-scrollY * (0.05 + k * 0.035)).toFixed(1)}px`); });
  });
  light();
  (function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000) || 0.016; last = t;
    const dy = scrollY - lastY; lastY = scrollY;
    W = W || track.scrollWidth / 4;
    x = mod(x + 60 * dt + dy * 0.9, W || 1);
    track.style.transform = `translate3d(${-x}px,0,0)`;
    requestAnimationFrame(loop);
  })(last);
  return {};
}

/* ---------- contact ---------- */
function contactPage(ctx) {
  const on = !!CONTACT.onAir, soc = [['Instagram', SITE.instagram, '@' + SITE.instagram.split('/').filter(Boolean).pop()], ['GitHub', SITE.github, '@' + SITE.github.split('/').filter(Boolean).pop()]];
  ctx.main.innerHTML = `<section class="page-pad"><div class="wrap ct">
      <p class="eyebrow" data-reveal>${esc(CONTACT.label)}</p><h1 class="page-title" data-reveal>${hl(CONTACT.title)}</h1><p class="sub" data-reveal>${esc(CONTACT.text)}</p>
      <a class="ct__mail" href="mailto:${esc(SITE.email)}" data-reveal><span>${esc(SITE.email)}</span>${ARROW}</a>
      <p class="ct__status mono" data-reveal><i class="dot" data-on="${on}"></i>${esc(on ? CONTACT.onAirText : CONTACT.offAirText)}</p>
      <ul class="ct__rows">${soc.map(([l, h, handle], i) => `<li data-reveal style="--d:${i * 0.08}s"><a class="ct__row" href="${esc(h)}" target="_blank" rel="noopener"><span class="r-num mono">(${pad(i + 1)})</span><span class="ct__t">${esc(l)}</span><span class="r-meta mono">${esc(handle)}</span><span class="r-go" aria-hidden="true">${ARROW}</span></a></li>`).join('')}</ul></div></section>${footer()}`;
  return {};
}

export const PAGES = { home, projects: projectsPage, gallery: galleryPage, about: aboutPage, contact: contactPage };
