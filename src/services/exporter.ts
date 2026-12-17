import JSZip from 'jszip'
import { MEDIA_CATALOG } from '../data/mediaCatalog'
import { FONT_PAIRS, RADIUS_MODES, THEMES } from '../data/themes'
import type { ClientSite, PhotoSlot } from '../types/site'
import { renderHelperAvatarSvg, resolveHelperProfile } from './helperAvatars'
import { renderLogoSvgString } from './logoSvg'
import { isLocalUploadRef, loadUploadedDataUrl } from './mediaStore'
import { generateInterviewBriefMd, slugify } from './siteCodec'

function esc(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function safeHref(url: string, fallback = '#quote'): string {
  const trimmed = (url ?? '').trim()
  if (!trimmed) return fallback
  if (/^(https?:|mailto:|tel:|#)/i.test(trimmed)) return esc(trimmed)
  return fallback
}

function telHref(phone: string): string {
  const digits = (phone ?? '').replace(/[^+\d]/g, '')
  return digits ? `tel:${digits}` : '#quote'
}

function parsePriceNumber(price: string): number {
  const match = (price ?? '').replace(/,/g, '').match(/\d+/)
  return match ? Number(match[0]) : 350
}

export interface ResolvedImageMap {
  slots: Record<PhotoSlot, string>
  customLogo: string
  stamp: string
}

export function buildExportCss(site: ClientSite): string {
  const t = THEMES[site.theme]
  const f = FONT_PAIRS[site.fontPair]
  const r = RADIUS_MODES[site.radius]
  return `:root {
  --bg: ${t.bg};
  --surface: ${t.surface};
  --surface-alt: ${t.surfaceAlt};
  --ink: ${t.ink};
  --muted: ${t.muted};
  --rule: ${t.rule};
  --accent: ${t.accent};
  --accent-ink: ${t.accentInk};
  --font-display: ${f.display};
  --font-body: ${f.body};
  --font-mono: ${f.mono};
  --display-weight: ${f.displayWeight};
  --display-track: ${f.displayTracking};
  --r-sm: ${r.sm};
  --r-md: ${r.md};
  --r-lg: ${r.lg};
  --tf-accent: ${t.accent};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
img { display: block; width: 100%; height: 100%; object-fit: cover; }
a { color: inherit; }
.wrap { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
.bar-top { background: var(--accent); color: var(--accent-ink); font-family: var(--font-mono); font-size: 12px; letter-spacing: .04em; text-transform: uppercase; padding: 8px 16px; text-align: center; }
header.nav { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--rule); }
.nav-in { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 68px; }
.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; font-family: var(--font-display); font-weight: var(--display-weight); font-size: 19px; letter-spacing: var(--display-track); }
.brand-mark { width: 32px; height: 32px; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); border-radius: var(--r-sm); flex: none; }
.brand-logo { width: auto; height: 30px; object-fit: contain; }
.nav-links { display: flex; align-items: center; gap: 22px; font-size: 14px; color: var(--muted); }
.nav-links a { text-decoration: none; }
.nav-links a:hover { color: var(--ink); }
.nav-cta { display: flex; align-items: center; gap: 10px; }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 18px; border-radius: var(--r-sm); border: 1px solid var(--rule); font: 600 14px/1 var(--font-body); text-decoration: none; cursor: pointer; background: var(--surface); color: var(--ink); }
.btn-primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
.btn-primary:hover { filter: brightness(1.06); }
.mono { font-family: var(--font-mono); font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
section { padding: 64px 0; border-bottom: 1px solid var(--rule); }
h1, h2, h3 { margin: 0; font-family: var(--font-display); font-weight: var(--display-weight); letter-spacing: var(--display-track); line-height: 1.05; }
h1 { font-size: clamp(2.4rem, 5vw, 4.4rem); }
h2 { font-size: clamp(1.75rem, 3vw, 2.6rem); }
h3 { font-size: 1.15rem; line-height: 1.2; }
.sub { font-size: 1.1rem; color: var(--muted); margin: 16px 0 24px; max-width: 52ch; }
.hero-split { display: grid; grid-template-columns: 1.05fr 1fr; gap: 36px; align-items: center; }
.hero-media { position: relative; aspect-ratio: 16 / 10; border-radius: var(--r-lg); overflow: hidden; border: 1px solid var(--rule); }
.hero-bleed { position: relative; padding: 96px 0; color: #f8f6f2; background-size: cover; background-position: center; }
.hero-bleed::before { content: ""; position: absolute; inset: 0; background: linear-gradient(95deg, rgba(12,14,16,.84), rgba(12,14,16,.48)); }
.hero-bleed .wrap { position: relative; z-index: 1; }
.hero-bleed .sub, .hero-bleed .mono { color: rgba(248,246,242,.82); }
.hero-collage { display: grid; grid-template-columns: 1fr 1fr .62fr; gap: 16px; align-items: end; }
.hero-collage .frame-a { aspect-ratio: 16 / 11; border-radius: var(--r-md); overflow: hidden; border: 1px solid var(--rule); }
.hero-collage .frame-b { aspect-ratio: 4 / 5; border-radius: var(--r-md); overflow: hidden; border: 1px solid var(--rule); }
.hero-framed { text-align: left; }
.hero-framed .top { display: grid; grid-template-columns: 1.2fr .8fr; gap: 28px; align-items: end; margin-bottom: 28px; }
.hero-framed .banner { aspect-ratio: 21 / 9; border-radius: var(--r-lg); overflow: hidden; border: 1px solid var(--rule); }
.stamp { width: 88px; height: 88px; object-fit: contain; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
.tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.tag { font-family: var(--font-mono); font-size: 11px; padding: 5px 9px; border: 1px solid var(--rule); border-radius: var(--r-sm); background: var(--surface); color: var(--muted); }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; padding: 36px 0; }
.stat-v { font-family: var(--font-display); font-size: clamp(1.9rem, 3vw, 2.8rem); font-weight: var(--display-weight); font-variant-numeric: tabular-nums; line-height: 1; }
.stat-l { font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin-top: 6px; }
.sec-head { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin-bottom: 28px; }
.ledger { border-top: 1px solid var(--rule); }
.ledger-row { display: grid; grid-template-columns: 1.2fr 1.6fr auto auto; gap: 18px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--rule); }
.price { font-family: var(--font-mono); font-weight: 600; font-size: 14px; color: var(--accent); font-variant-numeric: tabular-nums; }
.cards-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
.card { background: var(--surface); border: 1px solid var(--rule); border-radius: var(--r-md); overflow: hidden; display: flex; flex-direction: column; }
.card-img { aspect-ratio: 16 / 10; }
.card-body { padding: 18px; display: flex; flex-direction: column; gap: 6px; }
.card-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--rule); }
.tiers { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.compare-box { position: relative; aspect-ratio: 16 / 9; max-height: 540px; width: 100%; overflow: hidden; border-radius: var(--r-lg); border: 1px solid var(--rule); user-select: none; }
.compare-box .after-wrap { position: absolute; inset: 0; clip-path: inset(0 0 0 50%); }
.compare-line { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.35); pointer-events: none; }
.compare-box input[type=range] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; margin: 0; }
.compare-lbl { position: absolute; top: 14px; padding: 5px 10px; font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; background: rgba(15,17,19,.78); color: #fff; border-radius: var(--r-sm); pointer-events: none; }
.compare-lbl.left { left: 14px; }
.compare-lbl.right { right: 14px; }
.gal-bento { display: grid; grid-template-columns: 1.35fr 1fr .85fr; gap: 14px; }
.gal-bento .g-a { aspect-ratio: 3 / 2; }
.gal-bento .g-b { aspect-ratio: 1 / 1; }
.gal-bento .g-c { aspect-ratio: 3 / 4; }
.gal-bento figure, .gal-grid figure { margin: 0; border-radius: var(--r-md); overflow: hidden; border: 1px solid var(--rule); background: var(--surface); }
.gal-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.gal-grid figure { aspect-ratio: 4 / 3; }
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.step-n { font-family: var(--font-mono); font-size: 12px; color: var(--accent); margin-bottom: 8px; }
.crew-box { display: grid; grid-template-columns: 120px 1fr auto; gap: 24px; align-items: center; background: var(--surface); border: 1px solid var(--rule); border-radius: var(--r-md); padding: 24px; }
.crew-pic { width: 120px; height: 120px; border-radius: var(--r-md); overflow: hidden; border: 1px solid var(--rule); }
.reviews { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.rev { background: var(--surface); border: 1px solid var(--rule); border-radius: var(--r-md); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
.rev p { margin: 0; font-size: 15px; }
.faq-list details { border-bottom: 1px solid var(--rule); padding: 16px 0; }
.faq-list summary { cursor: pointer; font-weight: 600; font-size: 16px; list-style: none; display: flex; justify-content: space-between; gap: 12px; }
.faq-list details p { margin: 10px 0 0; color: var(--muted); max-width: 66ch; }
.cta-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 36px; align-items: start; }
form.quote { background: var(--surface); border: 1px solid var(--rule); border-radius: var(--r-md); padding: 24px; display: grid; gap: 12px; }
form.quote input, form.quote select, form.quote textarea { width: 100%; padding: 11px 12px; border: 1px solid var(--rule); border-radius: var(--r-sm); background: var(--bg); color: var(--ink); font: inherit; }
.est-box { background: var(--surface-alt); border: 1px solid var(--rule); border-radius: var(--r-sm); padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; }
footer { padding: 36px 0 80px; font-size: 14px; color: var(--muted); }
.foot-in { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 18px; }
.mob-bar { display: none; position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; background: var(--surface); border-top: 1px solid var(--rule); padding: 10px 14px; gap: 10px; }
[data-tilt] { perspective: 1100px; transform-style: preserve-3d; transition: transform .24s cubic-bezier(.22,1,.36,1), box-shadow .24s ease; box-shadow: 0 22px 44px -22px rgba(15,23,42,.34); }
[data-reveal] { opacity: 0; transform: perspective(900px) translate3d(0,18px,-14px) rotateX(4deg); transition: opacity .5s ease, transform .54s cubic-bezier(.22,1,.36,1); }
[data-reveal].is-in { opacity: 1; transform: none; }
.tf-av-svg { display: block; overflow: visible; filter: drop-shadow(0 5px 8px rgba(15,23,42,.18)); animation: av-bob 3.6s ease-in-out infinite; }
@keyframes av-bob { 0%,100% { transform: translateY(0) rotate(-1.2deg); } 50% { transform: translateY(-3px) rotate(1.5deg); } }
.ai-wrap { position: fixed; right: 20px; bottom: 20px; z-index: 40; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.ai-fab { display: inline-flex; align-items: center; gap: 10px; padding: 7px 14px 7px 8px; border-radius: 999px; border: 1px solid var(--rule); background: var(--surface); color: var(--ink); box-shadow: 0 14px 30px -10px rgba(15,23,42,.3); cursor: pointer; }
.ai-fab-av { width: 44px; height: 44px; border-radius: 999px; background: var(--surface-alt); display: grid; place-items: center; }
.ai-fab strong { display: block; font-family: var(--font-display); font-size: 13.5px; text-align: left; }
.ai-fab span { display: block; font-family: var(--font-mono); font-size: 10px; text-transform: uppercase; color: var(--muted); text-align: left; }
.ai-box { width: min(340px, calc(100vw - 28px)); background: var(--surface); border: 1px solid var(--rule); border-radius: var(--r-lg); box-shadow: 0 24px 48px -14px rgba(15,23,42,.36); overflow: hidden; }
.ai-box[hidden] { display: none; }
.ai-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; background: var(--surface-alt); border-bottom: 1px solid var(--rule); }
.ai-log { max-height: 220px; overflow-y: auto; padding: 12px; display: grid; gap: 8px; }
.ai-m { padding: 9px 11px; border-radius: var(--r-md); font-size: 13px; max-width: 90%; margin: 0; }
.ai-m.bot { background: var(--surface-alt); justify-self: start; }
.ai-m.usr { background: var(--accent); color: var(--accent-ink); justify-self: end; }
.ai-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 12px 10px; }
.ai-chips button { padding: 5px 9px; border-radius: 999px; border: 1px solid var(--rule); background: var(--bg); font-size: 11.5px; cursor: pointer; }
.ai-form { display: grid; grid-template-columns: 1fr auto; gap: 6px; padding: 10px; border-top: 1px solid var(--rule); }
.ai-form input { padding: 8px 10px; border: 1px solid var(--rule); border-radius: var(--r-sm); background: var(--bg); color: var(--ink); font: inherit; }
@media (prefers-reduced-motion: reduce) { [data-tilt], [data-reveal], .tf-av-svg { animation: none !important; transition: none !important; transform: none !important; opacity: 1 !important; } }
@media (max-width: 900px) {
  .nav-links { display: none; }
  .hero-split, .hero-collage, .hero-framed .top, .stats, .cards-2, .tiers, .gal-bento, .gal-grid, .steps, .crew-box, .reviews, .cta-grid { grid-template-columns: 1fr; }
  .ledger-row { grid-template-columns: 1fr; gap: 6px; }
  .mob-bar { display: grid; grid-template-columns: 1fr 1fr; }
  .ai-wrap { right: 12px; bottom: 72px; }
}
`
}

export function buildExportJs(): string {
  return `document.querySelectorAll('[data-compare]').forEach(function (box) {
  var range = box.querySelector('input[type="range"]');
  var after = box.querySelector('.after-wrap');
  var line = box.querySelector('.compare-line');
  if (!range || !after || !line) return;
  function update() {
    var v = Number(range.value || 50);
    after.style.clipPath = 'inset(0 0 0 ' + v + '%)';
    line.style.left = v + '%';
  }
  range.addEventListener('input', update);
  update();
});
var estSel = document.querySelector('[data-est-service]');
var estSize = document.querySelector('[data-est-size]');
var estOut = document.querySelector('[data-est-out]');
function updateEst() {
  if (!estSel || !estSize || !estOut) return;
  var base = Number(estSel.value || 350);
  var mult = Number(estSize.value || 1);
  var lo = Math.round(base * mult * 0.9);
  var hi = Math.round(base * mult * 1.25);
  estOut.textContent = '$' + lo.toLocaleString() + ' – $' + hi.toLocaleString();
}
if (estSel && estSize) {
  estSel.addEventListener('change', updateEst);
  estSize.addEventListener('change', updateEst);
  updateEst();
}
var form = document.querySelector('form[data-quote-form]');
if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var out = form.querySelector('[data-form-status]');
    var name = (form.querySelector('[name="name"]') || {}).value || 'Thanks';
    if (out) {
      out.textContent = 'Request recorded for ' + name + '. Connect your form endpoint or call directly to dispatch.';
      out.hidden = false;
    }
  });
}
if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var rx = ((0.5 - (e.clientY - r.top) / Math.max(1, r.height)) * 9).toFixed(2);
      var ry = (((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 9).toFixed(2);
      el.style.transform = 'perspective(1100px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    });
    el.addEventListener('pointerleave', function () {
      el.style.transform = '';
    });
  });
  var revEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    revEls.forEach(function (el) { io.observe(el); });
  } else {
    revEls.forEach(function (el) { el.classList.add('is-in'); });
  }
} else {
  document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
}
document.querySelectorAll('[data-ai-helper]').forEach(function (root) {
  var fab = root.querySelector('[data-ai-fab]');
  var box = root.querySelector('[data-ai-box]');
  var close = root.querySelector('[data-ai-close]');
  var log = root.querySelector('[data-ai-log]');
  var f = root.querySelector('[data-ai-form]');
  var inp = f ? f.querySelector('input') : null;
  var data = {};
  try { data = JSON.parse(root.getAttribute('data-ai-json') || '{}'); } catch (e) {}
  function addMsg(txt, cls) {
    if (!log) return;
    var p = document.createElement('p');
    p.className = 'ai-m ' + cls;
    p.textContent = txt;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function reply(q) {
    var s = String(q || '').toLowerCase();
    if (/price|cost|rate|ballpark|quote|how much|\\$/.test(s)) return data.prices || data.fallback;
    if (/fast|time|hour|when|today|long|open|book/.test(s)) return data.hours || data.fallback;
    if (/area|where|city|serve|cover|local/.test(s)) return data.areas || data.fallback;
    if (/licen|insur|warrant|permit/.test(s)) return data.license || data.fallback;
    return data.fallback || 'Call us directly for a flat quote.';
  }
  function ask(q) {
    var clean = String(q || '').trim();
    if (!clean) return;
    addMsg(clean, 'usr');
    addMsg(reply(clean), 'bot');
    if (inp) inp.value = '';
  }
  if (fab && box) fab.addEventListener('click', function () { box.hidden = !box.hidden; });
  if (close && box) close.addEventListener('click', function () { box.hidden = true; });
  root.querySelectorAll('[data-ai-chip]').forEach(function (btn) {
    btn.addEventListener('click', function () { ask(btn.textContent); });
  });
  if (f && inp) f.addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });
});
`
}

function imgTag(src: string, alt: string, pos = '50% 50%'): string {
  return `<img src="${esc(src)}" alt="${esc(alt)}" style="object-position:${esc(pos)}" loading="lazy" decoding="async">`
}

function renderSectionHtml(site: ClientSite, imgs: ResolvedImageMap, type: string, variant: string): string {
  const pos = (slot: PhotoSlot) => MEDIA_CATALOG[site.photos[slot].ref]?.objectPosition ?? '50% 50%'
  const a = site.addons
  if (type === 'hero') {
    const tags = [
      a.licenseRibbon ? site.license : '',
      a.financingBadge ? 'Monthly financing available' : '',
      a.bilingualBadge ? 'Se habla Español' : '',
    ].filter(Boolean)
    const tagHtml = tags.length ? `<div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''
    const ctas = `<div class="actions"><a class="btn btn-primary" href="#quote">${esc(site.primaryCta)}</a><a class="btn" href="${telHref(site.phone)}">${esc(site.secondaryCta)} · ${esc(site.phone)}</a></div>`
    const stampHtml = a.showStamp && imgs.stamp ? `<img class="stamp" src="${esc(imgs.stamp)}" alt="${esc(site.businessName)} seal">` : ''
    if (variant === 'full-bleed') {
      return `<section class="hero-bleed" style="background-image:url('${esc(imgs.slots.hero)}')"><div class="wrap"><p class="mono">${esc(site.microNicheName)} · ${esc(site.city)}, ${esc(site.state)}</p><h1 style="margin-top:10px;max-width:14ch">${esc(site.headline)}</h1><p class="sub">${esc(site.subhead)}</p>${ctas}${tagHtml}</div></section>`
    }
    const tilt = site.addons.motion3d ? ' data-tilt' : ''
    if (variant === 'collage') {
      return `<section><div class="wrap hero-collage"><div><p class="mono">${esc(site.city)}, ${esc(site.state)}</p><h1 style="margin-top:8px">${esc(site.headline)}</h1><p class="sub">${esc(site.subhead)}</p>${ctas}${tagHtml}</div><div class="frame-a"${tilt}>${imgTag(imgs.slots.hero, site.photos.hero.alt, pos('hero'))}</div><div class="frame-b"${tilt}>${imgTag(imgs.slots.inset, site.photos.inset.alt, pos('inset'))}</div></div></section>`
    }
    if (variant === 'framed') {
      return `<section class="hero-framed"><div class="wrap"><div class="top"><div><p class="mono">${esc(site.microNicheName)} · ${esc(site.city)}, ${esc(site.state)}</p><h1 style="margin-top:8px">${esc(site.headline)}</h1></div><div><p class="sub" style="margin-top:0">${esc(site.subhead)}</p>${ctas}</div></div><div class="banner"${tilt}>${imgTag(imgs.slots.hero, site.photos.hero.alt, pos('hero'))}</div>${tagHtml}</div></section>`
    }
    return `<section><div class="wrap hero-split"><div><p class="mono">${esc(site.microNicheName)} · ${esc(site.city)}, ${esc(site.state)}</p><h1 style="margin-top:10px">${esc(site.headline)}</h1><p class="sub">${esc(site.subhead)}</p>${ctas}${tagHtml}</div><div class="hero-media"${tilt}>${imgTag(imgs.slots.hero, site.photos.hero.alt, pos('hero'))}${stampHtml ? `<div style="position:absolute;right:14px;bottom:14px;background:rgba(255,255,255,.92);border-radius:999px;padding:6px">${stampHtml}</div>` : ''}</div></div></section>`
  }
  if (type === 'stats') {
    return `<section style="padding:0"><div class="wrap stats"${site.addons.motion3d ? ' data-reveal' : ''}>${site.stats.map((s) => `<div><div class="stat-v">${esc(s.value)}</div><div class="stat-l">${esc(s.label)}</div></div>`).join('')}</div></section>`
  }
  if (type === 'services') {
    const head = `<div class="sec-head"><div><p class="mono">Services</p><h2 style="margin-top:6px">Clear scope. Flat rates.</h2></div><span class="mono">${esc(site.hours)}</span></div>`
    const gallerySlots: PhotoSlot[] = ['g1', 'g2', 'g3', 'inset']
    if (variant === 'photo-cards') {
      return `<section id="services"><div class="wrap">${head}<div class="cards-2">${site.services.map((s, i) => `<article class="card"><div class="card-img">${imgTag(imgs.slots[gallerySlots[i % gallerySlots.length]], s.name, pos(gallerySlots[i % gallerySlots.length]))}</div><div class="card-body"><h3>${esc(s.name)}</h3><p style="margin:0;color:var(--muted)">${esc(s.line)}</p><div class="card-foot">${a.showPrices ? `<span class="price">${esc(s.price)}</span>` : '<span></span>'}<span class="mono">${esc(s.turnaround)}</span></div></div></article>`).join('')}</div></div></section>`
    }
    if (variant === 'tier-matrix') {
      return `<section id="services"><div class="wrap">${head}<div class="tiers">${site.services.map((s) => `<article class="card"><div class="card-body" style="flex:1"><span class="mono">${esc(s.turnaround)}</span><h3 style="margin-top:6px">${esc(s.name)}</h3><p style="margin:6px 0 0;color:var(--muted);font-size:14px">${esc(s.line)}</p><div class="card-foot" style="margin-top:auto">${a.showPrices ? `<span class="price">${esc(s.price)}</span>` : '<span class="mono">Quote</span>'}<a class="mono" href="#quote">Select →</a></div></div></article>`).join('')}</div></div></section>`
    }
    return `<section id="services"><div class="wrap">${head}<div class="ledger">${site.services.map((s) => `<div class="ledger-row"><h3>${esc(s.name)}</h3><span style="color:var(--muted)">${esc(s.line)}</span>${a.showPrices ? `<span class="price">${esc(s.price)}</span>` : '<span></span>'}<span class="mono">${esc(s.turnaround)}</span></div>`).join('')}</div></div></section>`
  }
  if (type === 'compare') {
    const lbls = a.beforeAfterLabels
      ? `<span class="compare-lbl left">${esc(site.compareBeforeLabel)}</span><span class="compare-lbl right">${esc(site.compareAfterLabel)}</span>`
      : ''
    return `<section id="compare"><div class="wrap"><div class="sec-head"><div><p class="mono">Progress View</p><h2 style="margin-top:6px">Drag to compare.</h2></div></div><div class="compare-box" data-compare>${imgTag(imgs.slots.before, site.photos.before.alt, pos('before'))}<div class="after-wrap">${imgTag(imgs.slots.after, site.photos.after.alt, pos('after'))}</div><div class="compare-line"></div>${lbls}<input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div></div></section>`
  }
  if (type === 'gallery') {
    const cls = variant === 'grid-43' ? 'gal-grid' : 'gal-bento'
    return `<section id="work"><div class="wrap"><div class="sec-head"><div><p class="mono">Recent Work</p><h2 style="margin-top:6px">From the jobsite.</h2></div></div><div class="${cls}"><figure class="g-a">${imgTag(imgs.slots.g1, site.photos.g1.alt, pos('g1'))}</figure><figure class="g-b">${imgTag(imgs.slots.g3, site.photos.g3.alt, pos('g3'))}</figure><figure class="g-c">${imgTag(imgs.slots.g2, site.photos.g2.alt, pos('g2'))}</figure></div></div></section>`
  }
  if (type === 'process') {
    return `<section><div class="wrap"><div class="sec-head"><div><p class="mono">How It Works</p><h2 style="margin-top:6px">Four quick steps.</h2></div></div><div class="steps">${site.process.map((p, i) => `<div><div class="step-n">0${i + 1}</div><h3>${esc(p.title)}</h3><p style="margin:6px 0 0;color:var(--muted);font-size:14px">${esc(p.line)}</p></div>`).join('')}</div></div></section>`
  }
  if (type === 'crew') {
    const lead = site.crew[0]
    if (!lead) return ''
    return `<section><div class="wrap"><div class="crew-box"><div class="crew-pic">${imgTag(imgs.slots.crew, lead.name, '50% 22%')}</div><div><p class="mono">Local Owner & Lead</p><h3 style="margin-top:4px;font-size:1.5rem">${esc(lead.name)}</h3><p style="margin:4px 0 0;color:var(--muted)">${esc(lead.role)} · ${esc(lead.years)} · ${esc(site.city)}, ${esc(site.state)}</p></div>${a.showStamp && imgs.stamp ? `<img class="stamp" src="${esc(imgs.stamp)}" alt="Verified trade seal">` : ''}</div></div></section>`
  }
  if (type === 'reviews') {
    return `<section id="reviews"><div class="wrap"><div class="sec-head"><div><p class="mono">Local Reviews</p><h2 style="margin-top:6px">Neighbors in ${esc(site.city)}.</h2></div>${a.googleReviewsLink && site.interview.googleUrl ? `<a class="mono" href="${safeHref(site.interview.googleUrl)}" target="_blank" rel="noopener noreferrer">Read on Google →</a>` : ''}</div><div class="reviews">${site.reviews.map((r) => `<blockquote class="rev" style="margin:0"><span class="mono" style="color:var(--accent)">${'★'.repeat(r.rating)}</span><p>“${esc(r.quote)}”</p><footer style="padding:0;font-size:13px">${esc(r.author)} · ${esc(r.location)}</footer></blockquote>`).join('')}</div></div></section>`
  }
  if (type === 'faq') {
    return `<section id="faq"><div class="wrap"><div class="sec-head"><div><p class="mono">FAQ</p><h2 style="margin-top:6px">Quick answers.</h2></div></div><div class="faq-list">${site.faqs.map((f) => `<details><summary>${esc(f.question)}<span>+</span></summary><p>${esc(f.answer)}</p></details>`).join('')}</div></div></section>`
  }
  if (type === 'cta') {
    const estHtml = a.quoteEstimator
      ? `<div class="est-box"><span class="mono">Ballpark Range</span><strong data-est-out class="price"></strong></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><select data-est-service aria-label="Select service">${site.services.map((s) => `<option value="${parsePriceNumber(s.price)}">${esc(s.name)}</option>`).join('')}</select><select data-est-size aria-label="Select scope size"><option value="1">Standard scope</option><option value="1.5">Medium / Multi-unit</option><option value="2.2">Large / Full project</option></select></div>`
      : ''
    return `<section id="quote"><div class="wrap cta-grid"><div><p class="mono">Fast Estimate</p><h2 style="margin-top:6px">Call or request a quote.</h2><p class="sub">${esc(site.phone)} · ${esc(site.email)}<br>${esc(site.hours)}</p>${a.serviceAreaChips ? `<div class="tags">${site.serviceAreas.map((c) => `<span class="tag">${esc(c)}</span>`).join('')}</div>` : ''}</div><form class="quote" data-quote-form>${estHtml}<input name="name" required placeholder="Your name"><input name="phone" type="tel" required placeholder="Phone number"><textarea name="note" rows="3" placeholder="Short job note (city + what you need)"></textarea><button class="btn btn-primary" type="submit">${esc(site.primaryCta)}</button><p class="mono" data-form-status hidden style="margin:4px 0 0;color:var(--accent)"></p></form></div></section>`
  }
  return ''
}

export function buildStandaloneHtml(
  site: ClientSite,
  imgs: ResolvedImageMap,
  mode: 'single' | 'linked' = 'single',
): string {
  const css = buildExportCss(site)
  const js = buildExportJs()
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>')
  const safeCss = css.replace(/<\/style>/gi, '<\\/style>')
  const brandHtml = imgs.customLogo
    ? `<img class="brand-logo" src="${esc(imgs.customLogo)}" alt="${esc(site.businessName)}">`
    : `<span class="brand-mark">${renderLogoSvgString(site.logoMark, 18)}</span><span>${esc(site.businessName)}</span>`
  const bodySections = site.sections
    .filter((s) => s.enabled)
    .map((s) => renderSectionHtml(site, imgs, s.type, s.variant))
    .join('\n')
  const headAssets =
    mode === 'linked'
      ? '<link rel="stylesheet" href="./styles.css">'
      : `<style>\n${safeCss}\n</style>`
  const footScript =
    mode === 'linked'
      ? '<script src="./script.js" defer></script>'
      : `<script>\n${safeJs}\n</script>`

  const helperProfile = resolveHelperProfile(
    site.microNicheSlug,
    site.parentNiche,
    site.microNicheName,
    site.businessName,
  )
  const helperJson = JSON.stringify({
    prices: `Starting rates: ${site.services.map((s) => `${s.name} (${s.price})`).join(' · ')}. Call ${site.phone} for a flat quote.`,
    hours: `Hours: ${site.hours}. Turnaround: ${site.services.slice(0, 2).map((s) => `${s.name} ${s.turnaround}`).join(' · ')}.`,
    areas: `Serving ${site.serviceAreas.join(', ')} around ${site.city}, ${site.state}.`,
    license: `${site.license}. Written scope on every job.`,
    fallback: `Call ${site.phone} or use the estimate form for ${site.businessName}.`,
  })
  const helperSvg = renderHelperAvatarSvg(helperProfile.kind, 38, 'exp')
  const helperHtml = site.addons.aiHelper
    ? `<div class="ai-wrap" data-ai-helper data-ai-json="${esc(helperJson)}">
    <div class="ai-box" data-ai-box hidden role="dialog" aria-label="${esc(helperProfile.mascotName)} AI Helper">
      <div class="ai-head"><strong>${esc(helperProfile.mascotName)} · ${esc(helperProfile.objectLabel)}</strong><button type="button" class="btn" style="padding:4px 8px" data-ai-close aria-label="Close">×</button></div>
      <div class="ai-log" data-ai-log><p class="ai-m bot">${esc(helperProfile.greeting)}</p></div>
      <div class="ai-chips">${helperProfile.quickPrompts.map((p) => `<button type="button" data-ai-chip>${esc(p)}</button>`).join('')}</div>
      <form class="ai-form" data-ai-form><input type="text" placeholder="Ask ${esc(helperProfile.mascotName)}..."><button class="btn btn-primary" type="submit">Go</button></form>
    </div>
    <button type="button" class="ai-fab" data-ai-fab><span class="ai-fab-av">${helperSvg}</span><span><strong>Ask ${esc(helperProfile.mascotName)}</strong><span>${esc(helperProfile.objectLabel)}</span></span></button>
  </div>`
    : ''

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(site.businessName)} — ${esc(site.microNicheName)} in ${esc(site.city)}, ${esc(site.state)}</title>
  <meta name="description" content="${esc(site.subhead)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=DM+Sans:wght@400;500;700&family=Fraunces:wght@500;600&family=IBM+Plex+Mono:wght@400;600&family=Instrument+Serif&family=Inter:wght@400;500;600;700&family=Oswald:wght@500;600&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  ${headAssets}
</head>
<body>
  ${site.addons.emergencyBar ? `<div class="bar-top">${esc(site.emergencyText)}</div>` : ''}
  <header class="nav">
    <div class="wrap nav-in">
      <a class="brand" href="#">${brandHtml}</a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#services">Services</a>
        <a href="#work">Work</a>
        <a href="#reviews">Reviews</a>
        <a href="#faq">FAQ</a>
      </nav>
      <div class="nav-cta">
        <a class="btn" href="${telHref(site.phone)}">${esc(site.phone)}</a>
        <a class="btn btn-primary" href="#quote">${esc(site.primaryCta)}</a>
      </div>
    </div>
  </header>
  <main>
${bodySections}
  </main>
  <footer>
    <div class="wrap foot-in">
      <span>© ${new Date().getFullYear()} ${esc(site.businessName)} · ${esc(site.city)}, ${esc(site.state)}</span>
      <span>${esc(site.license)} · ${esc(site.hours)}</span>
    </div>
  </footer>
  ${helperHtml}
  ${site.addons.mobileCallBar ? `<div class="mob-bar"><a class="btn" href="${telHref(site.phone)}">Call Now</a><a class="btn btn-primary" href="#quote">${esc(site.primaryCta)}</a></div>` : ''}
  ${footScript}
</body>
</html>
`
}

async function fetchAsDataUrl(path: string): Promise<string> {
  const res = await fetch(path)
  if (!res.ok) return ''
  const blob = await res.blob()
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => resolve('')
    reader.readAsDataURL(blob)
  })
}

async function resolvePhotoBytes(ref: string): Promise<{ ext: string; bytes: Uint8Array; dataUrl: string } | null> {
  if (!ref) return null
  if (isLocalUploadRef(ref)) {
    const dataUrl = await loadUploadedDataUrl(ref)
    if (!dataUrl || !dataUrl.includes(',')) return null
    const mimeMatch = dataUrl.match(/^data:image\/([a-z0-9+.-]+);base64,/i)
    const rawExt = (mimeMatch?.[1] ?? 'jpg').toLowerCase()
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt === 'svg+xml' ? 'svg' : rawExt
    const b64 = dataUrl.split(',')[1]
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i)
    return { ext, bytes, dataUrl }
  }
  if (MEDIA_CATALOG[ref]) {
    const url = `./media/p/${ref}.jpg`
    const res = await fetch(url)
    if (!res.ok) return null
    const buf = new Uint8Array(await res.arrayBuffer())
    const dataUrl = await fetchAsDataUrl(url)
    return { ext: 'jpg', bytes: buf, dataUrl }
  }
  return null
}

export async function exportSingleHtmlFile(site: ClientSite): Promise<Blob> {
  const slots: Record<PhotoSlot, string> = {
    hero: '',
    inset: '',
    before: '',
    after: '',
    g1: '',
    g2: '',
    g3: '',
    crew: '',
  }
  for (const slot of Object.keys(slots) as PhotoSlot[]) {
    const ref = site.photos[slot].ref
    if (ref && (ref.startsWith('http://') || ref.startsWith('https://'))) {
      slots[slot] = ref
    } else {
      const resolved = await resolvePhotoBytes(ref)
      slots[slot] = resolved?.dataUrl ?? ''
    }
  }
  let customLogo = ''
  if (site.customLogoRef) {
    const resolved = await resolvePhotoBytes(site.customLogoRef)
    customLogo = resolved?.dataUrl ?? ''
  }
  const stamp = site.addons.showStamp ? await fetchAsDataUrl(`./media/stamps/${site.stampNiche}.png`) : ''
  const html = buildStandaloneHtml(site, { slots, customLogo, stamp }, 'single')
  return new Blob([html], { type: 'text/html;charset=utf-8' })
}

export async function exportDeveloperZip(site: ClientSite, includeMedia = true): Promise<Blob> {
  const zip = new JSZip()
  const slots: Record<PhotoSlot, string> = {
    hero: '',
    inset: '',
    before: '',
    after: '',
    g1: '',
    g2: '',
    g3: '',
    crew: '',
  }
  const credits: string[] = [
    '# Image & Source Credits',
    '',
    'Built with Tradeframe. Stock photography sourced from Pexels (free Pexels License) unless replaced with client-owned uploads.',
    '',
  ]
  for (const slot of Object.keys(slots) as PhotoSlot[]) {
    const ref = site.photos[slot].ref
    if (!includeMedia || !ref) {
      slots[slot] = `./images/${slot}.jpg`
      continue
    }
    if (ref.startsWith('http://') || ref.startsWith('https://')) {
      slots[slot] = ref
      continue
    }
    const resolved = await resolvePhotoBytes(ref)
    if (resolved) {
      const filename = `images/${slot}.${resolved.ext}`
      zip.file(filename, resolved.bytes)
      slots[slot] = `./${filename}`
      if (MEDIA_CATALOG[ref]) {
        credits.push(`- \`${filename}\`: ${MEDIA_CATALOG[ref].sourceUrl} (Pexels License)`)
      } else {
        credits.push(`- \`${filename}\`: Client-uploaded asset`)
      }
    }
  }
  let customLogo = ''
  if (includeMedia && site.customLogoRef) {
    const resolved = await resolvePhotoBytes(site.customLogoRef)
    if (resolved) {
      const filename = `images/logo.${resolved.ext}`
      zip.file(filename, resolved.bytes)
      customLogo = `./${filename}`
    }
  }
  let stamp = ''
  if (includeMedia && site.addons.showStamp) {
    try {
      const res = await fetch(`./media/stamps/${site.stampNiche}.png`)
      if (res.ok) {
        zip.file('images/trade-stamp.png', new Uint8Array(await res.arrayBuffer()))
        stamp = './images/trade-stamp.png'
      }
    } catch {
      // Optional in offline/node test runs
    }
  }

  zip.file('index.html', buildStandaloneHtml(site, { slots, customLogo, stamp }, 'linked'))
  zip.file('styles.css', buildExportCss(site))
  zip.file('script.js', buildExportJs())
  zip.file('client.config.json', JSON.stringify(site, null, 2))
  zip.file('interview-brief.md', generateInterviewBriefMd(site))
  zip.file('CREDITS.md', credits.join('\n') + '\n')
  return zip.generateAsync({ type: 'blob' })
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function buildExportFilename(site: ClientSite, suffix: string): string {
  return `${slugify(site.businessName)}-${suffix}`
}
