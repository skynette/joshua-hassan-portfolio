import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { renderPng, fontFaceCss, closeBrowser } from '../src/render.mjs';
import { icoFromPngs } from '../src/ico.mjs';
import { glyphPoints } from '../src/mark.mjs';
import { MASKABLE_SCALE } from '../src/icons.mjs';

after(closeBrowser);

test('render refuses when Geist is missing', async () => {
  await assert.rejects(
    renderPng('<p style="font-family:Arial">x</p>', { width: 10, height: 10 }),
    /fonts missing/,
  );
});

test('render produces exact size', async () => {
  const html = `<style>${fontFaceCss()}</style><p style="font:600 20px 'Geist Mono'">~/joshuasol</p><p style="font:700 20px Geist">Have an idea?</p>`;
  const png = await renderPng(html, { width: 300, height: 100 });
  const m = await sharp(png).metadata();
  assert.equal(m.width, 300);
  assert.equal(m.height, 100);
});

test('ico holds 16 32 48', async () => {
  const pngs = await Promise.all([16, 32, 48].map((s) =>
    sharp({ create: { width: s, height: s, channels: 4, background: '#0A0A0A' } }).png().toBuffer()));
  const ico = icoFromPngs(pngs);
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  assert.deepEqual([0, 1, 2].map((i) => ico.readUInt8(6 + i * 16)), [16, 32, 48]);
  const off = ico.readUInt32LE(6 + 12);
  assert.equal(ico.subarray(off, off + 4).toString('latin1'), '\x89PNG');
});

test('maskable glyph fits the 80% safe circle', () => {
  for (const [x, y] of glyphPoints(MASKABLE_SCALE)) {
    assert.ok(Math.hypot(x - 32, y - 32) <= 0.4 * 64, `(${x},${y}) outside maskable safe zone`);
  }
});
