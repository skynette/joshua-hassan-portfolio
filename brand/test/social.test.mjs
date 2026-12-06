import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { SOCIAL } from '../src/templates/social.mjs';
import { measureRects, closeBrowser } from '../src/render.mjs';
import { coverHtml } from '../cover.mjs';

after(closeBrowser);
const root = new URL('../../public/brand/social/', import.meta.url).pathname;

test('banner content stays in safe zone', async () => {
  for (const [name, s] of Object.entries(SOCIAL)) {
    if (name === 'avatar') continue;
    const rects = await measureRects(s.html(), { width: s.width, height: s.height }, '[data-content]');
    assert.ok(rects.length >= 2, `${name}: has measured content`);
    for (const r of rects) {
      const inside = r.x >= s.safe.x - 0.5 && r.y >= s.safe.y - 0.5 &&
        r.x + r.w <= s.safe.x + s.safe.w + 0.5 && r.y + r.h <= s.safe.y + s.safe.h + 0.5;
      assert.ok(inside, `${name}: "${r.text}" at ${JSON.stringify(r)} outside ${JSON.stringify(s.safe)}`);
    }
  }
});

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const hitsCircle = (r, c) => {
  const nx = Math.max(r.x, Math.min(c.cx, r.x + r.w));
  const ny = Math.max(r.y, Math.min(c.cy, r.y + r.h));
  return (nx - c.cx) ** 2 + (ny - c.cy) ** 2 < c.r ** 2;
};

test('banner content stays clear of the profile photo', async () => {
  assert.ok(SOCIAL['x-header'].avoid, 'x-header models the profile photo');
  for (const [name, s] of Object.entries(SOCIAL)) {
    if (!s.avoid) continue;
    const rects = await measureRects(s.html(), { width: s.width, height: s.height }, '[data-content]');
    for (const r of rects) assert.ok(!hitsCircle(r, s.avoid), `${name}: "${r.text}" under the photo`);
  }
});

test('cover templates fit a long title or refuse it', async () => {
  const long = 'How I shipped a PDF compressor that never uploads your file to a server';
  for (const name of ['devto-cover', 'github-preview']) {
    const s = SOCIAL[name];
    const rects = await measureRects(await coverHtml(name, long), { width: s.width, height: s.height }, '[data-content]');
    assert.ok(rects.some((r) => r.text.includes('PDF compressor')), `${name}: title rendered`);
    for (const r of rects) {
      const inside = r.x >= s.safe.x - 0.5 && r.y >= s.safe.y - 0.5 &&
        r.x + r.w <= s.safe.x + s.safe.w + 0.5 && r.y + r.h <= s.safe.y + s.safe.h + 0.5;
      assert.ok(inside, `${name}: "${r.text.slice(0, 30)}" outside the safe zone`);
    }
    for (const [i, a] of rects.entries()) for (const b of rects.slice(i + 1)) {
      assert.ok(!overlaps(a, b), `${name}: "${a.text.slice(0, 20)}" overlaps "${b.text.slice(0, 20)}"`);
    }
  }
  await assert.rejects(coverHtml('devto-cover', 'word '.repeat(80)), /title too long/);
  await assert.rejects(coverHtml('og-home', 'x'), /not a cover template/);
});

test('social exports exist at exact sizes', async () => {
  for (const [name, s] of Object.entries(SOCIAL)) {
    const f = `${root}${name}.png`;
    assert.ok(existsSync(f), f);
    const m = await sharp(f).metadata();
    assert.deepEqual([m.width, m.height], [s.width, s.height], name);
  }
});
