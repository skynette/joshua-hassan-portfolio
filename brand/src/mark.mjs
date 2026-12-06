// The joshuasol mark: a black square holding a lowercase j and a lime cursor ("j_").
import { C, MARK } from './tokens.mjs';

const { dot, stem, stemWidth, cursor } = MARK;
const half = stemWidth / 2;

/** Corner points of the glyph (j dot, stem hook, cursor) after scaling about the centre. */
export function glyphPoints(glyphScale = 1) {
  const pts = [
    [dot.x, dot.y], [dot.x + dot.w, dot.y],
    [8, 51.5 - half], [8, 51.5 + half], // hook end, stroke edges
    [21.5 + half, 25], // stem top-right
    [cursor.x, cursor.y], [cursor.x + cursor.w, cursor.y],
    [cursor.x, cursor.y + cursor.h], [cursor.x + cursor.w, cursor.y + cursor.h],
  ];
  return pts.map(([x, y]) => [32 + (x - 32) * glyphScale, 32 + (y - 32) * glyphScale]);
}

function glyph({ jColor, cursorColor, glyphScale }) {
  const t = glyphScale === 1 ? '' : ` transform="translate(32 32) scale(${glyphScale}) translate(-32 -32)"`;
  return `<g${t}>` +
    `<rect x="${dot.x}" y="${dot.y}" width="${dot.w}" height="${dot.h}" fill="${jColor}"/>` +
    `<path d="${stem}" fill="none" stroke="${jColor}" stroke-width="${stemWidth}" stroke-linecap="butt"/>` +
    `<rect x="${cursor.x}" y="${cursor.y}" width="${cursor.w}" height="${cursor.h}" fill="${cursorColor}"/>` +
    `</g>`;
}

/**
 * @param {{variant?: 'primary'|'black'|'white', glyphScale?: number, size?: number}} [opts]
 * primary: full colour. black/white: one solid square with the j and cursor knocked out.
 */
export function markSvg({ variant = 'primary', glyphScale = 1, size } = {}) {
  const dims = size ? ` width="${size}" height="${size}"` : '';
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${dims}>`;
  if (variant === 'primary') {
    return open + `<rect width="64" height="64" fill="${C.ink}"/>` +
      glyph({ jColor: C.white, cursorColor: C.lime, glyphScale }) + '</svg>';
  }
  const fill = variant === 'white' ? C.white : C.ink;
  return open +
    `<mask id="k" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">` +
    `<rect width="64" height="64" fill="#FFFFFF"/>` + glyph({ jColor: '#000000', cursorColor: '#000000', glyphScale }) +
    `</mask>` +
    `<rect width="64" height="64" fill="${fill}" mask="url(#k)"/></svg>`;
}
