import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markSvg, glyphPoints } from '../src/mark.mjs';

test('primary mark matches spec geometry', () => {
  const s = markSvg();
  assert.match(s, /viewBox="0 0 64 64"/);
  assert.match(s, /#0A0A0A/);
  assert.match(s, /#D7FF3A/);
  assert.ok(s.includes('M21.5 25v18c0 5.5-3 8.5-8.5 8.5H8'));
  assert.doesNotMatch(s, /<text/);
});

test('one-colour marks use a single fill', () => {
  const visibleFills = (s) =>
    [...s.replace(/<mask[\s\S]*?<\/mask>/g, '').matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
  const b = new Set(visibleFills(markSvg({ variant: 'black' })));
  const w = new Set(visibleFills(markSvg({ variant: 'white' })));
  assert.deepEqual([...b], ['#0A0A0A']);
  assert.deepEqual([...w], ['#FFFFFF']);
});

test('avatar glyph fits inside circle', () => {
  for (const [x, y] of glyphPoints(0.78)) {
    assert.ok(Math.hypot(x - 32, y - 32) <= 32 - 1.5, `(${x},${y}) outside circle`);
  }
  // full-bleed hook corner does fall outside, which is why avatars scale the glyph
  assert.ok(glyphPoints(1).some(([x, y]) => Math.hypot(x - 32, y - 32) > 32));
});
