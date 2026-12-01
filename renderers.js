/* turns the content in darkroom.js into HTML. Text is always escaped. */
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = (n, l = 2) => String(n).padStart(l, '0');

/* *starred* words become highlighted ones */
export const hl = (t) => esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
export const plain = (t) => String(t).replace(/\*/g, '');

/* splits text into words for animation, keeping *starred* words highlighted.
   mode 'mask' = each word slides up out of a mask (headlines); 'dim' = each word can be brightened by scroll (quote) */
export function words(text, mode) {
  let on = false, i = 0, out = [];
  String(text).split('*').forEach((seg, k) => {
    if (k) on = !on;
    seg.split(/\s+/).filter(Boolean).forEach((w) => {
      const cls = on ? ' hl' : '';
      out.push(mode === 'mask'
        ? `<span class="w"><span class="wi${cls}" style="--i:${i++}">${esc(w)}</span></span>`
        : `<span class="mw${cls}">${esc(w)}</span>`);
    });
  });
  return out.join(' ');
}

/* "kite" -> images/kite.webp (+ images/kite-sm.webp). A path with a slash or dot is used as written. */
const isBase = (s) => !/[\/.]/.test(s);
export function norm(p) {
  const b = isBase(p.src);
  return { ...p, full: b ? `images/${b ? p.src : ''}.webp` : p.src, thumb: p.thumb || (b ? `images/${p.src}-sm.webp` : p.src), title: p.title || p.alt || '' };
}

export function img(p, sizes, eager) {
  const dims = p.w && p.h ? ` width="${p.w}" height="${p.h}"` : '';
  const tw = p.w ? Math.round(p.w * Math.min(1, 1200 / Math.max(p.w, p.h))) : 1200;   /* the small version is 1200px on its long edge */
  const set = p.thumb !== p.full ? ` srcset="${esc(p.thumb)} ${tw}w, ${esc(p.full)} ${p.w || 3000}w" sizes="${sizes}"` : '';
  return `<img src="${esc(p.thumb)}"${set}${dims} alt="${esc(p.alt || '')}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
}

export function btn(b) {
  const ext = b.external ? ' target="_blank" rel="noopener"' : '';
  return `<a class="btn${b.solid ? ' solid' : ''}" href="${esc(b.href)}"${ext}>${esc(b.label)}${b.external ? ' <span aria-hidden="true">↗</span>' : ''}</a>`;
}

export function navLinks(nav) {
  return nav.map(([label, href]) => /^https?:/.test(href)
    ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span></a>`
    : `<a href="${esc(href)}">${esc(label)}</a>`).join('');
}

export function hero(H) {
  const im = H.image, b = isBase(im.src);
  const src = b ? `images/${im.src}-3200.webp` : im.src;
  const set = b ? ` srcset="images/${im.src}-1600.webp 1600w, images/${im.src}-3200.webp 3200w" sizes="100vw"` : '';
  return `<div class="hero-media"><img class="hero-img" src="${esc(src)}"${set} alt="${esc(im.alt)}" fetchpriority="high"></div>
  <div class="hero-shade"></div>
  <div class="hero-copy">
    <p class="eyebrow" data-intro style="--d:.35s">${esc(H.eyebrow)}</p>
    <h1 id="hero-title" aria-label="${esc(plain(H.headline))}"><span aria-hidden="true">${words(H.headline, 'mask')}</span></h1>
    <p class="lede" data-intro style="--d:.75s">${esc(H.lede)}</p>
    <div class="cta" data-intro style="--d:.9s">${(H.buttons || []).map(btn).join('')}</div>
  </div>
  ${H.credit ? `<div class="hero-credit" data-intro style="--d:1.1s"><button type="button" data-open="credit">${esc(H.credit.label)}</button></div>` : ''}`;
}

export function manifesto(M) {
  return `<div class="wrap"><p class="mono">${esc(M.label)}</p><blockquote class="quote" id="quote" aria-label="${esc(plain(M.quote))}"><span aria-hidden="true">${words(M.quote, 'dim')}</span></blockquote></div>`;
}

export function work(W) {
  const arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const rows = W.projects.map((pr, i) => {
    const cover = norm(pr.cover);
    /* two more photos from the project peek out behind the cover and fan open on hover */
    const others = pr.photos.filter((p) => p.thumb !== cover.thumb);
    const peeks = [others[0], others[Math.floor(others.length / 2)]].filter(Boolean);
    const fan = peeks.map((p, k) => `<span class="fi fi${k + 1}">${img({ ...p, alt: '' }, '176px')}</span>`).join('');
    return `<li data-reveal style="--d:${i * 0.08}s"><a class="row" href="#work/${esc(pr.id)}">
      <span class="r-num mono">(${pad(i + 1)})</span>
      <span class="r-title">${hl(pr.title)}</span>
      <span class="r-thumb"><span class="fan">${fan}<span class="fi fi0">${img({ ...cover, alt: '' }, '176px')}</span></span></span>
      <span class="r-meta mono"><span class="c">${pr.photos.length} ${esc(W.countLabel || 'frames')}</span><span>${esc(pr.location)}</span></span>
      <span class="r-go" aria-hidden="true">${arrow}</span>
    </a></li>`;
  }).join('');
  return `<div class="wrap">
    <div class="list-head mono" data-reveal><h2 id="work-title" class="mono">${esc(W.label)}</h2><span>${pad(W.projects.length)} ${esc(W.unit)}</span></div>
    <ul class="rows">${rows}</ul></div>`;
}

export function gallerySection() {
  return '<div id="rg-mount"></div>';
}

export function tile(p, list, i) {
  return `<li data-reveal style="--d:${Math.min(i % 6, 5) * 0.07}s"><button type="button" class="ph" data-photo="${list}:${i}" aria-label="View ${esc(p.title)}">
    ${img(p, '(min-width:1000px) 30vw, (min-width:600px) 45vw, 92vw')}
    <span class="ph-cap">${esc(p.title)}</span></button></li>`;
}

/* project dialog tiles have no scroll-reveal */
export const dialogTile = (p, i) => tile(p, 'project', i).replace(' data-reveal', '');

export function about(A) {
  const po = norm(A.portrait);
  return `<div class="wrap about-grid">
    <div class="portrait" data-reveal><div class="portrait-in">${img(po, '(min-width:820px) 420px, 340px')}</div></div>
    <div>
      <p class="eyebrow" data-reveal>${esc(A.label)}</p>
      <h2 id="about-title" data-reveal>${hl(A.title)}</h2>
      <p class="lede" data-reveal>${esc(A.text)}</p>
      <dl class="facts">${A.facts.map(([k, v], i) => `<div data-reveal style="--d:${i * 0.08}s"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div></div>`;
}

export function contact(C, S) {
  return `<div class="wrap">
    <p class="eyebrow" data-reveal>${esc(C.label)}</p>
    <h2 id="contact-title" data-reveal>${hl(C.title)}</h2>
    <p class="sub" data-reveal>${esc(C.text)}</p>
    <div class="cta" data-reveal>
      ${btn({ label: 'Client galleries', href: S.clients, external: true, solid: true })}
      ${btn({ label: 'Email me', href: 'mailto:' + S.email })}
      ${btn({ label: 'Instagram', href: S.instagram, external: true })}
      ${btn({ label: 'GitHub', href: S.github, external: true })}
    </div>
    <p class="fine">© ${new Date().getFullYear()} ${esc(C.footer)}</p></div>`;
}
