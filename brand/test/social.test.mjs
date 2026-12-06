import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { SOCIAL } from '../src/templates/social.mjs';
import { measureRects, closeBrowser } from '../src/render.mjs';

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

test('social exports exist at exact sizes', async () => {
  for (const [name, s] of Object.entries(SOCIAL)) {
    const f = `${root}${name}.png`;
    assert.ok(existsSync(f), f);
    const m = await sharp(f).metadata();
    assert.deepEqual([m.width, m.height], [s.width, s.height], name);
  }
});
