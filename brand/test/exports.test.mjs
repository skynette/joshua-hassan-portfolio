// Checks the files `npm run brand` writes into public/brand/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

const root = new URL('../../public/brand/', import.meta.url).pathname;
const LOGOS = ['mark', 'mark-black', 'mark-white', 'wordmark-light', 'wordmark-dark', 'wordmark-black', 'wordmark-white',
  'lockup-h-light', 'lockup-h-dark', 'lockup-s-light', 'lockup-s-dark', 'lockup-h-light-byline', 'lockup-h-dark-byline'];

test('logo exports exist with exact sizes', async () => {
  for (const name of LOGOS) {
    assert.ok(existsSync(`${root}logo/${name}.svg`), `${name}.svg`);
    for (const w of [512, 1024, 2048]) {
      const f = `${root}logo/${name}-${w}.png`;
      assert.ok(existsSync(f), f);
      assert.equal((await sharp(f).metadata()).width, w, f);
    }
  }
  for (const f of readdirSync(`${root}logo`).filter((f) => f.endsWith('.svg'))) {
    assert.doesNotMatch(readFileSync(`${root}logo/${f}`, 'utf8'), /<text/, f);
  }
});

test('icon exports exist with exact sizes', async () => {
  const sizes = { 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512, 'icon-maskable-512.png': 512 };
  for (const [f, s] of Object.entries(sizes)) {
    const m = await sharp(`${root}icons/${f}`).metadata();
    assert.equal(m.width, s, f);
    assert.equal(m.height, s, f);
  }
  for (const f of ['favicon.svg', 'favicon.ico', 'site.webmanifest']) assert.ok(existsSync(`${root}icons/${f}`), f);
  const man = JSON.parse(readFileSync(`${root}icons/site.webmanifest`, 'utf8'));
  assert.equal(man.name, 'joshuasol');
  assert.equal(man.theme_color, '#0A0A0A');
  assert.ok(man.icons.some((i) => i.purpose === 'maskable'));
});
