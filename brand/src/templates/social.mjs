// Social banners and OG cards, drawn in the joshuasol.com look: white board with a dot grid,
// black ink, flat project-colour windows, Geist headlines and Geist Mono HUD labels.
// Everything a person should read carries data-content and must sit inside the entry's safe rect.
import { C, COPY } from '../tokens.mjs';
import { markSvg } from '../mark.mjs';
import { lockupSvg } from '../lockup.mjs';
import { fontFaceCss } from '../render.mjs';
import { AVATAR_SCALE } from '../icons.mjs';

const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const PROJECTS = [
  { host: 'tender.joshuasol.com', color: C.mustard, tag: 'BRIEF → QUOTE' },
  { host: 'trimfile.joshuasol.com', color: C.pink, tag: 'RUNS IN YOUR BROWSER' },
  { host: 'quiz-rally.joshuasol.com', color: C.cyan, tag: 'LIVE TEAM TRIVIA' },
];

function doc({ width, height, dark = false, body }) {
  const bg = dark ? C.ink : C.white;
  const dot = dark ? '#2A2D33' : C.dots;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaceCss()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${width}px;height:${height}px;overflow:hidden}
body{position:relative;background:${bg};background-image:radial-gradient(${dot} 1.3px,transparent 1.6px);background-size:24px 24px;background-position:12px 12px;
 font-family:Geist,sans-serif;color:${dark ? C.white : C.ink};-webkit-font-smoothing:antialiased}
.abs{position:absolute}
.head{font-weight:700;letter-spacing:-0.045em;line-height:.98}
.hud{font-family:'Geist Mono',monospace;font-weight:500;text-transform:uppercase;letter-spacing:.06em;color:${dark ? C.grey : '#6B7080'}}
.win{position:absolute;background:${C.white};border:2px solid ${C.ink}}
.win .bar{height:30px;display:flex;align-items:center;padding:0 10px;white-space:nowrap;overflow:hidden;font:500 13px 'Geist Mono',monospace;color:${C.ink};border-bottom:2px solid ${C.ink}}
.win .body{position:absolute;inset:32px 0 0 0;background:${C.panel};padding:16px;display:flex;flex-direction:column;gap:10px}
.win .ln{height:10px;background:#DADDE3}
.chip{position:absolute;background:${C.ink};color:${C.white};font:500 13px 'Geist Mono',monospace;letter-spacing:.04em;padding:6px 9px;white-space:nowrap}
</style></head><body>${body}</body></html>`;
}

/** A schematic project window: coloured title bar, skeleton body. Decorative unless `content`. */
function win({ x, y, w, h, p, content = false }) {
  const dc = content ? ' data-content' : '';
  return `<div class="win" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">` +
    `<div class="bar" style="background:${p.color}"${dc}>${p.host}</div>` +
    `<div class="body"><div class="ln" style="width:70%"></div><div class="ln" style="width:52%"></div><div class="ln" style="width:61%"></div></div></div>`;
}

const lockup = (dark, h, x, y, byline = false) =>
  `<img data-content alt="joshuasol" class="abs" style="left:${x}px;top:${y}px;height:${h}px" src="${uri(lockupSvg({ layout: 'horizontal', ground: dark ? 'dark' : 'light', byline }))}">`;

/** Wide banner: lockup, tagline, HUD inside the safe rect; a cascade of project windows to the right. */
function wide({ width, height, safe, scale = 1 }) {
  const lockH = Math.round(52 * scale);
  const tag = Math.round(50 * scale);
  const hud = Math.round(16 * scale);
  const ww = Math.max(244, Math.round(250 * scale));
  const wh = Math.round(128 * scale);
  const dx = Math.round(70 * scale);
  const dy = Math.round((safe.h - wh) / 2);
  const x0 = safe.x + safe.w - ww - 2 * dx;
  const wins = PROJECTS.map((p, i) => win({ x: x0 + i * dx, y: safe.y + i * dy, w: ww, h: wh, p })).join('');
  const lines = COPY.tagline.replace('? ', '?<br>');
  const body =
    lockup(false, lockH, safe.x, safe.y) +
    `<div data-content class="abs head" style="left:${safe.x}px;top:${safe.y + lockH + 16 * scale}px;font-size:${tag}px">${lines}</div>` +
    `<div data-content class="abs hud" style="left:${safe.x}px;top:${safe.y + safe.h - hud * 1.3}px;font-size:${hud}px">${COPY.hud}</div>` +
    wins;
  return doc({ width, height, body });
}

/** 1200×630-style card: big headline on the left, a visual on the right. */
function card({ width, height, safe, headline, kicker, dark = false, visual = 'windows', titleSize = 84 }) {
  // A title has the room between its top and the domain line; brand/cover.mjs shrinks it to fit.
  const lockH = 48;
  const right = safe.x + safe.w;
  let vis = '';
  if (visual === 'windows') {
    const ww = 300, wh = 190;
    vis = win({ x: right - ww - 40, y: safe.y + 10, w: ww, h: wh, p: PROJECTS[0] }) +
      win({ x: right - ww, y: safe.y + 150, w: ww, h: wh, p: PROJECTS[1] }) +
      win({ x: right - ww - 80, y: safe.y + 290, w: ww * 0.8, h: wh * 0.9, p: PROJECTS[2] }) +
      `<div class="chip" style="left:${right - ww - 40 - 120}px;top:${safe.y + 120}px">${PROJECTS[0].tag}</div>`;
  } else if (visual === 'mark') {
    const s = 300;
    vis = `<img class="abs" alt="" style="left:${right - s}px;top:${safe.y + (safe.h - s) / 2}px;width:${s}px;height:${s}px" src="${uri(markSvg())}">`;
  }
  const body =
    lockup(dark, lockH, safe.x, safe.y) +
    (kicker ? `<div data-content class="abs hud" style="left:${safe.x}px;top:${safe.y + 92}px;font-size:15px">${esc(kicker)}</div>` : '') +
    `<div data-content data-title class="abs head" style="left:${safe.x}px;top:${safe.y + 128}px;font-size:${titleSize}px;max-width:${visual ? safe.w * 0.6 : safe.w}px">${esc(headline)}</div>` +
    `<div data-content class="abs hud" style="left:${safe.x}px;top:${safe.y + safe.h - 20}px;font-size:15px">${COPY.domain}</div>` +
    vis;
  return doc({ width, height, dark, body });
}

const OG_SAFE = { x: 60, y: 60, w: 1080, h: 510 };

export const SOCIAL = {
  avatar: {
    width: 1024, height: 1024, safe: { x: 0, y: 0, w: 1024, h: 1024 },
    html: () => doc({ width: 1024, height: 1024, body: `<img alt="" style="width:1024px;height:1024px;display:block" src="${uri(markSvg({ glyphScale: AVATAR_SCALE }))}">` }),
  },
  linkedin: {
    width: 1584, height: 396, safe: { x: 568, y: 40, w: 976, h: 316 },
    html() { return wide({ ...this, scale: 1.1 }); },
  },
  'x-header': {
    // The profile photo overlaps the bottom-left (about 134px at 16px in on a 600px-wide header,
    // centred on the bottom edge). Content starts right of it and the test keeps it out of `avoid`.
    width: 1500, height: 500, safe: { x: 420, y: 90, w: 1030, h: 320 },
    avoid: { cx: 208, cy: 500, r: 180 },
    html() { return wide({ ...this, scale: 1.1 }); },
  },
  'github-header': {
    width: 1280, height: 320, safe: { x: 64, y: 40, w: 1152, h: 240 },
    html() { return wide({ ...this, scale: 0.85 }); },
  },
  'github-preview': {
    width: 1280, height: 640, safe: { x: 80, y: 80, w: 1120, h: 480 },
    cover: true,
    html({ title = 'joshuasol', titleSize = 92 } = {}) {
      return card({ ...this, headline: title, kicker: 'github.com/skynette', dark: true, visual: 'mark', titleSize });
    },
  },
  'devto-cover': {
    width: 1000, height: 420, safe: { x: 60, y: 50, w: 880, h: 320 },
    cover: true,
    html({ title = 'Notes from ~/joshuasol', titleSize = 64 } = {}) {
      return card({ ...this, headline: title, kicker: 'dev.to / technical articles', visual: null, titleSize });
    },
  },
  'og-home': {
    width: 1200, height: 630, safe: OG_SAFE,
    html({ headline = COPY.tagline } = {}) { return card({ ...this, headline, kicker: 'Software engineer / working worldwide' }); },
  },
  'og-work': {
    width: 1200, height: 630, safe: OG_SAFE,
    html({ headline = "Some of what I've built." } = {}) { return card({ ...this, headline, kicker: 'Work / products and sites' }); },
  },
  'og-brand': {
    width: 1200, height: 630, safe: OG_SAFE,
    html({ headline = 'Brand kit' } = {}) { return card({ ...this, headline, kicker: 'Logo, colour, type, voice, downloads', visual: 'mark' }); },
  },
};
