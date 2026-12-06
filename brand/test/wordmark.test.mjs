import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wordmarkPaths, wordmarkSvg } from '../src/wordmark.mjs';
import { lockupSvg } from '../src/lockup.mjs';

const GROUNDS = ['light', 'dark', 'black', 'white'];
const cursorFill = (s) => s.match(/<rect data-part="cursor"[^>]*fill="(#[0-9A-F]{6})"/i)?.[1].toUpperCase();

test('wordmark has no live text', () => {
  for (const g of GROUNDS) {
    const s = wordmarkSvg({ ground: g });
    assert.doesNotMatch(s, /<text/);
    assert.match(s, /viewBox="0 0 [\d.]+ [\d.]+"/);
    assert.match(s, /<path /);
  }
});

test('L3 cursor colour', () => {
  assert.equal(cursorFill(wordmarkSvg({ ground: 'light' })), '#0A0A0A');
  assert.equal(cursorFill(wordmarkSvg({ ground: 'dark' })), '#D7FF3A');
});

test('cursor sits on baseline', () => {
  const w = wordmarkPaths({ fontSize: 100 });
  assert.ok(Math.abs(w.cursor.y + w.cursor.h - w.baseline) < 0.01);
  assert.ok(Math.abs(w.cursor.w - 55) < 0.01 && Math.abs(w.cursor.h - 14) < 0.01);
  assert.ok(w.glyphs.length === 11, 'one path per glyph of ~/joshuasol');
});

test('lockups include clear space', () => {
  for (const layout of ['horizontal', 'stacked']) {
    for (const ground of ['light', 'dark']) {
      for (const byline of [false, true]) {
        const s = lockupSvg({ layout, ground, byline });
        assert.doesNotMatch(s, /<text/);
        const [, , vw, vh] = s.match(/viewBox="([\d. ]+)"/)[1].split(' ').map(Number);
        const [, x, y, k] = s.match(/data-part="mark" transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)"/).map(Number);
        const cs = (9 / 64) * 64 * k;
        assert.ok(x >= cs - 0.01 && y >= cs - 0.01, `${layout}/${ground}: mark inside clear space`);
        assert.ok(x + 64 * k <= vw - cs + 0.01 && y + 64 * k <= vh - cs + 0.01);
      }
    }
  }
  assert.match(lockupSvg({ layout: 'horizontal', ground: 'light', byline: true }), /data-part="byline"/);
});
