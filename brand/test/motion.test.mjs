import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markBlinkSvg, wordmarkTypeSvg } from '../src/motion.mjs';

test('blink is discrete', () => {
  const s = markBlinkSvg();
  assert.match(s, /calcMode="discrete"/);
  assert.match(s, /dur="1.1s"/);
  assert.match(s, /M21.5 25v18c0 5.5-3 8.5-8.5 8.5H8/);
});

test('type-on respects reduced motion', () => {
  for (const ground of ['light', 'dark']) {
    const s = wordmarkTypeSvg({ ground });
    assert.doesNotMatch(s, /<text/);
    const css = s.match(/<style>([\s\S]*?)<\/style>/)[1];
    const outside = css.replace(/@media \(prefers-reduced-motion: no-preference\)\{[\s\S]*\}\s*$/, '');
    assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/);
    assert.doesNotMatch(outside, /animation|@keyframes/, 'motion only inside the no-preference query');
    assert.equal((s.match(/<path /g) || []).length, 11, 'one path per glyph');
  }
});
