// Mark + wordmark lockups, with the clear space (9/64 of the mark width) built into the viewBox.
import { C, COPY } from './tokens.mjs';
import { markSvg } from './mark.mjs';
import { outline, wordmarkPaths, wordmarkBody, wordmarkColors } from './wordmark.mjs';

const r = (n) => Number(n.toFixed(2));
const markInner = () => markSvg().replace(/^<svg[^>]*>|<\/svg>$/g, '');

/**
 * @param {{layout?: 'horizontal'|'stacked', ground?: 'light'|'dark', byline?: boolean}} [opts]
 */
export function lockupSvg({ layout = 'horizontal', ground = 'light', byline = false } = {}) {
  const fontSize = 100;
  const w = wordmarkPaths({ fontSize });
  const markH = w.capHeight * 1.6;
  const k = markH / 64;
  const cs = (9 / 64) * markH;
  const by = byline ? outline(COPY.byline.toUpperCase(), { weight: 500, fontSize: 0.2 * fontSize, tracking: 0.04 }) : null;
  const byGap = 0.08 * fontSize; // the wordmark box already includes the j's descender
  const byBlock = by ? byGap + by.height : 0;
  const byColor = ground === 'dark' ? C.grey : '#6B7080';

  let markX, markY, wordX, wordY, width, height;
  if (layout === 'horizontal') {
    const gap = markH / 2;
    const textW = Math.max(w.width, by ? by.advance : 0);
    markX = cs;
    wordX = cs + markH + gap;
    // centre the mark on the cap-height band of the wordmark
    const capMid = w.baseline - w.capHeight / 2;
    wordY = cs + Math.max(0, markH / 2 - capMid);
    markY = wordY + capMid - markH / 2;
    const textBottom = wordY + w.height + byBlock;
    width = wordX + textW + cs;
    height = Math.max(markY + markH, textBottom) + cs;
  } else {
    const gap = 0.25 * markH;
    const textW = Math.max(w.width, by ? by.advance : 0);
    width = Math.max(textW, markH) + 2 * cs;
    markX = (width - markH) / 2;
    markY = cs;
    wordX = (width - w.width) / 2;
    wordY = cs + markH + gap;
    height = wordY + w.height + byBlock + cs;
  }

  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(width)} ${r(height)}">`;
  s += `<g data-part="mark" transform="translate(${r(markX)} ${r(markY)}) scale(${k.toFixed(5)})">${markInner()}</g>`;
  s += `<g data-part="wordmark" transform="translate(${r(wordX)} ${r(wordY)})">${wordmarkBody(w, wordmarkColors(ground))}</g>`;
  if (by) {
    const bx = layout === 'horizontal' ? wordX : (width - by.advance) / 2;
    const byTop = wordY + w.height + byGap;
    s += `<g data-part="byline" fill="${byColor}" transform="translate(${r(bx)} ${r(byTop)})">` +
      by.glyphs.map((g) => `<path d="${g.d}"/>`).join('') + '</g>';
  }
  return s + '</svg>';
}
