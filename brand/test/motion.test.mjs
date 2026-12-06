import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markBlinkSvg, wordmarkTypeSvg, wordmarkBlinkSvg } from '../src/motion.mjs';
import { wordmarkSvg } from '../src/wordmark.mjs';

test('blink is discrete and respects reduced motion', () => {
  const s = markBlinkSvg();
  assert.match(s, /M21.5 25v18c0 5.5-3 8.5-8.5 8.5H8/);
  assert.doesNotMatch(s, /<animate/, 'SMIL ignores reduced motion');
  const css = s.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.match(css, /^@media \(prefers-reduced-motion: no-preference\)\{[\s\S]*\}$/, 'all motion inside the no-preference query');
  assert.match(css, /1\.1s steps\(1,end\)/);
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

test('blinking wordmark: same artwork, only the cursor blinks, and only when motion is allowed', () => {
  for (const ground of ['light', 'dark']) {
    const s = wordmarkBlinkSvg({ ground });
    const css = s.match(/<style>([\s\S]*?)<\/style>/)[1];
    assert.match(css, /^@media \(prefers-reduced-motion: no-preference\)\{\.cur\{animation:blink 1\.1s steps\(1,end\) infinite\}@keyframes blink\{50%\{opacity:0\}\}\}$/);
    assert.equal(s.replace(/<style>[\s\S]*?<\/style>/, '').replace(' class="cur"', ''), wordmarkSvg({ ground }), `${ground}: artwork unchanged`);
  }
});
