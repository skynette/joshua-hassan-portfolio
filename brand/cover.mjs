// A dev.to cover or GitHub social preview with your own title:
//   node brand/cover.mjs devto-cover "Title" [out.png]
//   node brand/cover.mjs github-preview "repo-name" [out.png]
// The title shrinks until it fits the safe zone without touching the other lines; if it
// can't fit at 32px, this refuses instead of shipping a clipped image.
import { writeFileSync } from 'node:fs';
import { SOCIAL } from './src/templates/social.mjs';
import { measureRects, renderPng, closeBrowser } from './src/render.mjs';

const MIN = 32;
const STEP = 4;

const fits = (rects, safe) => {
  const inSafe = (r) => r.x >= safe.x - 0.5 && r.y >= safe.y - 0.5 &&
    r.x + r.w <= safe.x + safe.w + 0.5 && r.y + r.h <= safe.y + safe.h + 0.5;
  const apart = (a, b) => !(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h);
  return rects.every(inSafe) && rects.every((a, i) => rects.slice(i + 1).every((b) => apart(a, b)));
};

/** HTML for a cover template with `title`, at the largest title size that fits. */
export async function coverHtml(name, title) {
  const s = SOCIAL[name];
  if (!s?.cover) throw new Error(`${name} is not a cover template (use devto-cover or github-preview)`);
  const start = Number(s.html().match(/data-title[^>]*font-size:(\d+)px/)[1]);
  for (let size = start; size >= MIN; size -= STEP) {
    const html = s.html({ title, titleSize: size });
    if (fits(await measureRects(html, { width: s.width, height: s.height }, '[data-content]'), s.safe)) return html;
  }
  throw new Error(`title too long for ${name}: it doesn't fit even at ${MIN}px. Shorten it.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [name, title, out = `${name}.png`] = process.argv.slice(2);
  if (!name || !title) {
    console.error('usage: node brand/cover.mjs <devto-cover|github-preview> "Title" [out.png]');
    process.exit(1);
  }
  try {
    const s = SOCIAL[name];
    writeFileSync(out, await renderPng(await coverHtml(name, title), { width: s.width, height: s.height }));
    console.log(`wrote ${out}`);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    await closeBrowser();
  }
}
