// Motion versions: the mark with a blinking cursor, and ~/joshuasol_ typing itself out.
// The cursor blinks on/off in hard steps (1.1s), never fades. Reduced motion gets the static wordmark.
import { markSvg } from './mark.mjs';
import { wordmarkPaths, wordmarkColors, wordmarkSvg } from './wordmark.mjs';

// CSS, not SMIL: SMIL can't see prefers-reduced-motion, so those viewers would get a blink forever.
const BLINK_CSS = '@media (prefers-reduced-motion: no-preference){.cur{animation:blink 1.1s steps(1,end) infinite}@keyframes blink{50%{opacity:0}}}';

export function markBlinkSvg() {
  // The cursor is the last rect in the mark; give it the blink.
  return markSvg()
    .replace(/(<rect x="33")/, '$1 class="cur"')
    .replace(/(<svg[^>]*>)/, `$1<style>${BLINK_CSS}</style>`);
}

/** The static wordmark with its cursor blinking: for site headers and footers. */
export function wordmarkBlinkSvg({ ground = 'light' } = {}) {
  return wordmarkSvg({ ground })
    .replace('data-part="cursor"', 'class="cur" data-part="cursor"')
    .replace(/(<svg[^>]*>)/, `$1<style>${BLINK_CSS}</style>`);
}

/** @param {{ground?: 'light'|'dark'}} [opts] */
export function wordmarkTypeSvg({ ground = 'light' } = {}) {
  const w = wordmarkPaths({ fontSize: 100 });
  const col = wordmarkColors(ground);
  const step = 60; // ms per glyph
  const done = w.glyphs.length * step;
  const delays = w.glyphs.map((_, i) => `.g${i}{animation-delay:${i * step}ms}`).join('');
  const css = `@media (prefers-reduced-motion: no-preference){` +
    `.g{opacity:0;animation:on 1ms steps(1,end) forwards}${delays}` +
    `.cur{animation:blink 1.1s steps(1,end) ${done}ms infinite}` +
    `@keyframes on{to{opacity:1}}@keyframes blink{50%{opacity:0}}}`;
  const paths = w.glyphs.map((g, i) =>
    `<path class="g g${i}" fill="${g.part === 'prefix' ? col.prefix : col.name}" d="${g.d}"/>`).join('');
  const c = w.cursor;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.width.toFixed(2)} ${w.height.toFixed(2)}">` +
    `<style>${css}</style>${paths}` +
    `<rect class="cur" x="${c.x.toFixed(2)}" y="${c.y.toFixed(2)}" width="${c.w.toFixed(2)}" height="${c.h.toFixed(2)}" fill="${col.cursor}"/>` +
    `</svg>`;
}
