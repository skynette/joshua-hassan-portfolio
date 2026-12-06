// Print: business card (85×55mm trim, 3mm bleed each side) and A4 letterhead.
import { C, COPY } from '../tokens.mjs';
import { markSvg } from '../mark.mjs';
import { wordmarkSvg } from '../wordmark.mjs';
import { lockupSvg } from '../lockup.mjs';
import { fontFaceCss } from '../render.mjs';

const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
export const CARD = { widthMm: 91, heightMm: 61, bleedMm: 3, insetMm: 5 };
const IN = CARD.bleedMm + CARD.insetMm; // content inset from the page edge

const base = (page, extra = '') => `<style>${fontFaceCss()}
@page{size:${page};margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:Geist,sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased}
.mono{font-family:'Geist Mono',monospace}
${extra}</style>`;

const cardCss = `.page{position:relative;width:${CARD.widthMm}mm;height:${CARD.heightMm}mm;overflow:hidden;break-after:page}
.page:last-child{break-after:auto}`;

function frontPage() {
  return `<section class="page" style="background:${C.ink}">` +
    `<img alt="joshuasol" src="${uri(markSvg())}" style="position:absolute;width:22mm;height:22mm;left:${(CARD.widthMm - 22) / 2}mm;top:${(CARD.heightMm - 22) / 2}mm">` +
    `</section>`;
}

function backPage() {
  return `<section class="page" style="background:${C.white}">` +
    `<img alt="~/joshuasol_" src="${uri(wordmarkSvg({ ground: 'light' }))}" style="position:absolute;left:${IN}mm;top:${IN}mm;height:6mm">` +
    `<div style="position:absolute;left:${IN}mm;bottom:${IN}mm;font-size:8.5pt;line-height:1.35">` +
    `<div style="font-weight:700;font-size:10pt">${COPY.name}</div>` +
    `<div style="color:#6B7080">${COPY.title}</div>` +
    `<div class="mono" style="font-size:7.5pt;margin-top:2.2mm">${COPY.domain}<br>${COPY.email}</div>` +
    `</div></section>`;
}

const cardDoc = (pages) => `<!doctype html><html><head><meta charset="utf-8">${base(`${CARD.widthMm}mm ${CARD.heightMm}mm`, cardCss)}</head><body>${pages}</body></html>`;

export const cardFrontHtml = () => cardDoc(frontPage());
export const cardBackHtml = () => cardDoc(backPage());
export const cardHtml = () => cardDoc(frontPage() + backPage());

export function letterheadHtml() {
  return `<!doctype html><html><head><meta charset="utf-8"><title>joshuasol letterhead</title>${base('A4', `
.sheet{position:relative;width:210mm;height:297mm;overflow:hidden}
.top{position:absolute;left:18mm;right:18mm;top:16mm;display:flex;justify-content:space-between;align-items:flex-start}
.hud{font-family:'Geist Mono',monospace;font-size:7pt;letter-spacing:.06em;color:#6B7080;text-align:right;line-height:1.6}
.rule{position:absolute;left:18mm;right:18mm;top:36mm;border-top:0.4mm solid ${C.ink}}
.body{position:absolute;left:18mm;right:18mm;top:46mm;bottom:30mm;font-size:10.5pt;line-height:1.55}
.foot{position:absolute;left:18mm;right:18mm;bottom:14mm;display:flex;justify-content:space-between;font-family:'Geist Mono',monospace;font-size:7.5pt;color:${C.ink}}`)}</head><body>
<div class="sheet">
 <div class="top"><img alt="joshuasol" src="${uri(lockupSvg({ layout: 'horizontal', ground: 'light' }))}" style="height:12mm;margin:-1.4mm 0 0 -1.4mm">
  <div class="hud">${COPY.hud.split(' / ').join('<br>')}</div></div>
 <div class="rule"></div>
 <div class="body" contenteditable="true"></div>
 <div class="foot"><span>${COPY.name} / ${COPY.title}</span><span>${COPY.domain} / ${COPY.email}</span></div>
</div></body></html>`;
}
