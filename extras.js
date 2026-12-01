/* the status strip at the very top: little chips with the Adelaide clock, the temperature, a golden hour countdown, the moon and what you're up to */
import { esc } from './renderers.js';
const $ = (s, r = document) => r.querySelector(s);

const moon = () => {   /* how much of the moon is lit, worked out from the date (no internet needed) */
  const jd = Date.now() / 86400000 + 2440587.5, ph = (((jd - 2451550.1) / 29.530588853) % 1 + 1) % 1;
  const name = ph < 0.03 || ph > 0.97 ? 'New' : ph < 0.22 ? 'Waxing crescent' : ph < 0.28 ? 'First quarter' : ph < 0.47 ? 'Waxing gibbous' : ph < 0.53 ? 'Full' : ph < 0.72 ? 'Waning gibbous' : ph < 0.78 ? 'Last quarter' : 'Waning crescent';
  return { pct: Math.round(((1 - Math.cos(2 * Math.PI * ph)) / 2) * 100), name };
};

export function status(cfg, shootsOpen, el) {
  if (!cfg || cfg.show === false) { el.remove(); return; }
  const tz = cfg.timezone || 'Australia/Adelaide';
  const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const chip = (id, label, val, hidden) => `<span class="chip" id="${id}"${hidden ? ' hidden' : ''}>${esc(label)}::<b>${val}</b></span>`;
  const now = cfg.now && cfg.now.length ? cfg.now : null;
  el.innerHTML = chip('st-time', cfg.zone || 'ADL', '--:--:--') + chip('st-temp', 'TEMP', '--', true) + chip('st-gold', 'GOLDEN HOUR', '--', true) + chip('st-moon', 'MOON', '--') + (now ? chip('st-now', 'NOW', esc(now[0])) : '') + chip('st-shoots', 'SHOOTS', shootsOpen ? 'OPEN' : 'CLOSED');
  const b = (id) => $(`#${id} b`, el);
  const clock = () => { try { b('st-time').textContent = fmt.format(new Date()); } catch (e) { /* unknown time zone */ } };
  clock(); setInterval(clock, 1000);
  const m = moon(); b('st-moon').textContent = `${m.pct}%`; $('#st-moon', el).title = m.name;
  if (now && now.length > 1) {   /* the NOW chip swaps text every few seconds */
    let k = 0; const nb = b('st-now');
    setInterval(() => { k = (k + 1) % now.length; nb.style.opacity = 0; setTimeout(() => { nb.textContent = now[k]; nb.style.opacity = 1; }, 300); }, 5200);
  }
  if (cfg.weather) weather(cfg, tz, b, el);
}

/* temperature and sunrise/sunset from the free open-meteo.com service (cached for 30 minutes). If it can't be reached the chips just stay hidden. */
async function weather(cfg, tz, b, el) {
  let d = null;
  try { const c = JSON.parse(localStorage.getItem('wx') || 'null'); if (c && Date.now() - c.t < 18e5) d = c.d; } catch (e) { /* none */ }
  if (!d) {
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${cfg.latitude}&longitude=${cfg.longitude}&current=temperature_2m&daily=sunrise,sunset&forecast_days=1&timezone=${encodeURIComponent(tz)}`);
      if (!r.ok) throw 0;
      const j = await r.json();
      d = { temp: j.current.temperature_2m, rise: j.daily.sunrise[0], set: j.daily.sunset[0] };
      try { localStorage.setItem('wx', JSON.stringify({ t: Date.now(), d })); } catch (e) { /* private mode */ }
    } catch (e) { return; }
  }
  b('st-temp').textContent = `${Math.round(d.temp)}°C`; $('#st-temp', el).hidden = false;
  const mins = (s) => { const [h, m] = s.slice(11, 16).split(':').map(Number); return h * 60 + m; };
  const rise = mins(d.rise), set = mins(d.set), gold = $('#st-gold', el);
  const tick = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const now = Number(p.find((x) => x.type === 'hour').value) * 60 + Number(p.find((x) => x.type === 'minute').value);
    let txt;
    if ((now >= rise && now <= rise + 60) || (now >= set - 60 && now <= set)) txt = 'NOW';
    else { const next = now < rise ? rise : now < set - 60 ? set - 60 : rise + 1440, diff = next - now; txt = `in ${Math.floor(diff / 60)}h ${String(diff % 60).padStart(2, '0')}m`; }
    b('st-gold').textContent = txt; gold.hidden = false;
  };
  tick(); setInterval(tick, 30000);
}
