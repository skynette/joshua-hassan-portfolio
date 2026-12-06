// Small-size icons. The master's 9-unit stem can't land on whole pixels at 16 or 32px,
// so those two sizes are drawn on their own pixel grid.
import { C } from './tokens.mjs';

/** Glyph scale for avatars: keeps the hook inside a circle crop. */
export const AVATAR_SCALE = 0.78;
/** Glyph scale for maskable icons: keeps the glyph inside the 80% safe circle. */
export const MASKABLE_SCALE = 0.72;

const svg = (n, rects) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges">` +
  `<rect width="${n}" height="${n}" fill="${C.ink}"/>` +
  rects.map(([x, y, w, h, f]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`).join('') +
  '</svg>';

export function favicon16Svg() {
  return svg(16, [
    [4, 2, 2, 2, C.white], // dot
    [4, 6, 2, 6, C.white], // stem
    [2, 12, 4, 2, C.white], // hook
    [8, 11, 5, 2, C.lime], // cursor
  ]);
}

export function favicon32Svg() {
  return svg(32, [
    [8, 4, 4, 4, C.white], // dot
    [8, 12, 4, 13, C.white], // stem
    [10, 25, 2, 1, C.white], // inner step of the curve
    [4, 24, 6, 4, C.white], // hook
    [17, 22, 10, 4, C.lime], // cursor
  ]);
}
