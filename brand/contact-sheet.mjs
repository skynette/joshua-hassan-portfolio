// Builds brand/contact-sheet.html: every export on one self-contained page, for review.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { renderPng } from './src/render.mjs';
import { cardFrontHtml, cardBackHtml, letterheadHtml } from './src/templates/print.mjs';
import { signatureHtml } from './src/templates/signature.mjs';
import { SOCIAL } from './src/templates/social.mjs';
import { fontFaceCss } from './src/render.mjs';

const B = new URL('../public/brand/', import.meta.url).pathname;
const OUT = new URL('./contact-sheet.html', import.meta.url).pathname;
const mime = (f) => (f.endsWith('.svg') ? 'image/svg+xml' : 'image/png');
const src = (rel) => `data:${mime(rel)};base64,${readFileSync(B + rel).toString('base64')}`;
const png = (buf) => `data:image/png;base64,${buf.toString('base64')}`;

export async function contactSheet() {
  const logos = readdirSync(`${B}logo`).filter((f) => f.endsWith('.svg')).sort();
  const tile = (f) => {
    const dark = /dark|white/.test(f);
    return `<figure><div class="t${dark ? ' dk' : ''}"><img src="${src(`logo/${f}`)}"></div><figcaption>${f}</figcaption></figure>`;
  };

  const social = Object.entries(SOCIAL).map(([name, s]) => {
    const { x, y, w, h } = s.safe;
    const pct = (a, b) => `${(100 * a / b).toFixed(3)}%`;
    const overlay = name === 'avatar'
      ? '<div class="circle"></div>'
      : `<div class="safe" style="left:${pct(x, s.width)};top:${pct(y, s.height)};width:${pct(w, s.width)};height:${pct(h, s.height)}"></div>`;
    return `<figure><div class="ban" style="max-width:${Math.min(s.width, 1100)}px"><img src="${src(`social/${name}.png`)}">${overlay}</div><figcaption>${name} · ${s.width}×${s.height}</figcaption></figure>`;
  }).join('');

  const card = async (html) => png(await renderPng(html.replace('<body>', '<body style="zoom:3">'), { width: 1032, height: 692 }));
  const letter = png(await renderPng(letterheadHtml(), { width: 794, height: 1123 }));
  const sig = signatureHtml().replace('https://joshuasol.com/brand/email/mark-96.png', src('email/mark-96.png'));

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>joshuasol brand kit: contact sheet</title><style>${fontFaceCss()}
body{margin:0;padding:40px;background:#F5F6F8;font-family:Geist,sans-serif;color:#0A0A0A}
h1{font-size:40px;letter-spacing:-.04em;margin:0 0 6px}h2{font:600 13px 'Geist Mono',monospace;text-transform:uppercase;letter-spacing:.08em;margin:48px 0 16px;color:#6B7080}
p{max-width:70ch;color:#3a3d44}
.grid{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
figure{margin:0}figcaption{font:500 11px 'Geist Mono',monospace;color:#6B7080;margin-top:6px}
.t{width:300px;height:150px;display:grid;place-items:center;background:#fff;border:1px solid #E3E5EA;padding:20px;box-sizing:border-box}
.t.dk{background:#0A0A0A;border-color:#0A0A0A}.t>img{max-width:260px;max-height:110px}
.px{image-rendering:pixelated}
.ban{position:relative;border:1px solid #E3E5EA;background:#fff}.ban img{display:block;width:100%}
.safe{position:absolute;outline:2px dashed #1F3DFF;pointer-events:none}
.circle{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 2px #1F3DFF inset;pointer-events:none}
body.nosafe .safe,body.nosafe .circle{display:none}
.toggle{position:fixed;top:16px;right:16px;font:500 12px 'Geist Mono',monospace;background:#0A0A0A;color:#fff;padding:8px 12px;cursor:pointer;border:0}
.sig{background:#fff;padding:20px;border:1px solid #E3E5EA;display:inline-block}
</style></head><body>
<button class="toggle" onclick="document.body.classList.toggle('nosafe')">Toggle safe zones</button>
<h1>joshuasol brand kit</h1>
<p>Every export from <code>npm run brand</code>. Blue dashed boxes show each platform's safe zone (where its UI won't cover the content). The circle on the avatar is the crop most platforms apply.</p>

<h2>Logo</h2><div class="grid">${logos.map(tile).join('')}</div>

<h2>Icons</h2><div class="grid">
<figure><div class="t"><img class="px" src="${src('icons/favicon-16.png')}" style="width:16px;height:16px"></div><figcaption>favicon 16px, actual size</figcaption></figure>
<figure><div class="t"><img class="px" src="${src('icons/favicon-16.png')}" style="width:110px;height:110px"></div><figcaption>favicon 16px at 800%</figcaption></figure>
<figure><div class="t"><img class="px" src="${src('icons/favicon-32.png')}" style="width:110px;height:110px"></div><figcaption>favicon 32px at 400%</figcaption></figure>
<figure><div class="t"><img src="${src('icons/apple-touch-icon.png')}" style="width:90px;border-radius:20px"></div><figcaption>apple-touch-icon 180 (iOS rounds it)</figcaption></figure>
<figure><div class="t"><div style="position:relative;width:128px;height:128px"><img src="${src('icons/icon-maskable-512.png')}" style="width:128px;border-radius:50%"></div></div><figcaption>maskable 512, circle crop</figcaption></figure>
</div>

<h2>Social and OG</h2><div class="grid" style="flex-direction:column">${social}</div>

<h2>Print</h2><div class="grid">
<figure><img src="${await card(cardFrontHtml())}" style="width:420px;border:1px solid #E3E5EA"><figcaption>business card front · 85×55mm + 3mm bleed</figcaption></figure>
<figure><img src="${await card(cardBackHtml())}" style="width:420px;border:1px solid #E3E5EA"><figcaption>business card back</figcaption></figure>
<figure><img src="${letter}" style="width:420px;border:1px solid #E3E5EA"><figcaption>letterhead · A4</figcaption></figure>
</div>

<h2>Email signature</h2><div class="sig">${sig}</div>

<h2>Motion</h2><div class="grid">
<figure><div class="t dk"><img src="${src('motion/mark-blink.svg')}" style="height:100px"></div><figcaption>mark-blink.svg</figcaption></figure>
<figure><div class="t"><img src="${src('motion/wordmark-type.svg')}"></div><figcaption>wordmark-type.svg (reload to replay)</figcaption></figure>
<figure><div class="t dk"><img src="${src('motion/wordmark-type-dark.svg')}"></div><figcaption>wordmark-type-dark.svg</figcaption></figure>
</div>
</body></html>`;
  writeFileSync(OUT, html);
  return OUT;
}
