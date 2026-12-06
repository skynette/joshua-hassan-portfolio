// The ~/joshuasol_ wordmark, outlined from Geist Mono so it never depends on an installed font.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import { C } from './tokens.mjs';

const require = createRequire(import.meta.url);
const fonts = new Map();

/** Load a static Geist Mono weight (500 or 600) from @fontsource. */
export function monoFont(weight = 600) {
  if (!fonts.has(weight)) {
    const file = require.resolve(`@fontsource/geist-mono/files/geist-mono-latin-${weight}-normal.woff`);
    const buf = readFileSync(file);
    fonts.set(weight, opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return fonts.get(weight);
}

/**
 * Outline a string, one path per glyph, with tracking in em.
 * Returns glyph paths with the baseline at y = ascender.
 */
export function outline(text, { weight = 600, fontSize = 100, tracking = -0.03 } = {}) {
  const font = monoFont(weight);
  const scale = fontSize / font.unitsPerEm;
  const baseline = font.ascender * scale;
  let x = 0;
  const glyphs = [];
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    const d = g.getPath(x, baseline, fontSize).toPathData(2);
    if (d) glyphs.push({ ch, d, x });
    x += g.advanceWidth * scale + tracking * fontSize;
  }
  return {
    glyphs,
    advance: x - tracking * fontSize, // no tracking after the last glyph
    baseline,
    descent: -font.descender * scale,
    capHeight: (font.tables.os2?.sCapHeight ?? font.ascender * 0.7) * scale,
    height: (font.ascender - font.descender) * scale,
  };
}

/** Geometry of ~/joshuasol_ at a given size: glyph paths split by part, plus the cursor bar. */
export function wordmarkPaths({ fontSize = 100 } = {}) {
  const o = outline('~/joshuasol', { weight: 600, fontSize });
  const glyphs = o.glyphs.map((g, i) => ({ ...g, part: i < 2 ? 'prefix' : 'name' }));
  const w = 0.55 * fontSize;
  const h = 0.14 * fontSize;
  const cursor = { x: o.advance + 0.04 * fontSize, y: o.baseline - h, w, h };
  return {
    glyphs,
    prefixD: glyphs.filter((g) => g.part === 'prefix').map((g) => g.d).join(''),
    nameD: glyphs.filter((g) => g.part === 'name').map((g) => g.d).join(''),
    cursor,
    width: cursor.x + w,
    height: o.height,
    baseline: o.baseline,
    capHeight: o.capHeight,
  };
}

/** Colours per ground. L3: the cursor is ink on light, lime on dark. */
export function wordmarkColors(ground) {
  switch (ground) {
    case 'light': return { prefix: C.grey, name: C.ink, cursor: C.ink };
    case 'dark': return { prefix: C.greyDark, name: C.white, cursor: C.lime };
    case 'black': return { prefix: C.ink, name: C.ink, cursor: C.ink };
    case 'white': return { prefix: C.white, name: C.white, cursor: C.white };
    default: throw new Error(`unknown ground: ${ground}`);
  }
}

/** The wordmark's inner SVG elements (no <svg> wrapper), for embedding in lockups. */
export function wordmarkBody(w, colors) {
  const c = w.cursor;
  return `<path data-part="prefix" fill="${colors.prefix}" d="${w.prefixD}"/>` +
    `<path data-part="name" fill="${colors.name}" d="${w.nameD}"/>` +
    `<rect data-part="cursor" x="${c.x.toFixed(2)}" y="${c.y.toFixed(2)}" width="${c.w.toFixed(2)}" height="${c.h.toFixed(2)}" fill="${colors.cursor}"/>`;
}

/** @param {{ground?: 'light'|'dark'|'black'|'white', fontSize?: number}} [opts] */
export function wordmarkSvg({ ground = 'light', fontSize = 100 } = {}) {
  const w = wordmarkPaths({ fontSize });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.width.toFixed(2)} ${w.height.toFixed(2)}">` +
    wordmarkBody(w, wordmarkColors(ground)) + '</svg>';
}
