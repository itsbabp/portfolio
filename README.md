<h1 align="center">Jacob's Photos (WIP)</h1>

<p align="center">
  A quiet, fast photography portfolio.<br>
  Plain HTML, CSS and JavaScript. No frameworks, no build step.
</p>

<p align="center">
  <a href="https://itsbabp.github.io/portfolio/"><b>Visit the site</b></a> &nbsp;·&nbsp;
  <a href="https://itsbabpphotos.mypixieset.com">Client galleries</a> &nbsp;·&nbsp;
  <a href="https://instagram.com/itsbabpphotos">Instagram</a>
</p>

---

## Highlights

- **Zero build step:** plain HTML, CSS, and JavaScript. Upload the folder to GitHub Pages and it works.
- **Live status bar** at the top with the Adelaide clock, temperature, golden hour countdown, moon phase, and rotating "now" lines.
- **Multiple gallery views** to switch between: a 3D ring, a wall layout, and a contact sheet.
- **Smooth motion & transitions** powered by Lenis smooth scrolling, parallax, and scroll reveals (all toggleable).
- **Dual-resolution WebP photos** (`3000px` full size + `1200px` `-sm` thumbnails) for fast loading and sharp full-screen viewing.
- **Your Site of Grace (`grace.js`):** rest here and change things. Everything the site says, shows, or links to lives in this one file.

## How it works

### Project structure

```text
.
├── index.html          Home page
├── grace.js            Your Site of Grace — all content, links, and settings
├── styles.css          The look
├── app.js              Shared functionality (menu, page transitions, photo viewer, project pages)
├── pages.js            Page builders
├── ring.js             The gallery (ring, wall, sheet)
├── extras.js           The status chips
├── motion.js           Opening transition, smooth scroll (Lenis), reveals
├── renderers.js        Small helpers that build HTML
├── projects/
│   └── index.html
├── gallery/
│   └── index.html
├── about/
│   └── index.html
├── contact/
│   └── index.html
└── images/             Photos stored as dual-resolution WebPs (name.webp and name-sm.webp)
```

Each page folder (`projects/`, `gallery/`, `about/`, `contact/`) uses a nearly identical `index.html` that loads the same scripts and uses `<base href="../">` to resolve `images/` and `styles.css`.

### Your Site of Grace (`grace.js`)

Instead of hardcoding content across multiple HTML files, everything is controlled from `grace.js`:

- **`THEME`** — The highlight colour of the starred words, background and text colours
- **`MOTION`** — Smooth scrolling, the opening transition, parallax and scroll animations
- **`STATUS`** — The chips at the very top (Adelaide clock, temperature, golden hour countdown, moon, rotating "now" lines)
- **`SITE`, `NAV`** — Name, email, links, the pill menu
- **`HOME`** — The scrolling home page: photos, captions, project links, and the Clients button
- **`MANIFESTO`** — The big quote at the bottom of the About page
- **`WORK`** — Projects and the photos in each (the film strips)
- **`GALLERY`** — The gallery photos, default layout, and the ring's speed and depth
- **`ABOUT`, `CONTACT`** — The About and Contact pages

*(Wrapping words in `*stars*` inside any title or quote automatically highlights them using the theme accent colour.)*

### External services & fallback behaviour

- Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis), loaded from a CDN. If it cannot load, the site falls back to normal scrolling.
- Weather & golden hour use the free [open-meteo.com](https://open-meteo.com) API. If unreachable, those status chips stay hidden automatically.

## Preview locally

Browsers block ES modules when opening `index.html` directly from local files, so run a lightweight local server in the project folder:

```bash
python3 -m http.server 8000      # on Windows: py -m http.server 8000
```

Then open <http://localhost:8000>.

## Credits

Code & Photographs &copy; 2026 Jacob. All rights reserved. You are welcome to view the code to see how it works, but please do not copy or reuse it without permission.
