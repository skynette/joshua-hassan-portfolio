import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { signatureHtml } from '../src/templates/signature.mjs';
import { cardFrontHtml, cardBackHtml, letterheadHtml } from '../src/templates/print.mjs';
import { SOCIAL } from '../src/templates/social.mjs';

const root = new URL('../private/', import.meta.url).pathname; // stationery: for Joshua, not the public site
const pub = new URL('../../public/brand/', import.meta.url).pathname;

test('stationery stays off the public site', () => {
  assert.ok(!existsSync(`${pub}print`), 'public/brand/print exists');
  assert.deepEqual(readdirSync(`${pub}email`), ['mark-96.png'], 'only the signature image is public');
});

test('signature is email-client safe', () => {
  const s = signatureHtml();
  assert.doesNotMatch(s, /<svg/i);
  assert.doesNotMatch(s, /<style/i);
  assert.doesNotMatch(s, /class=/i);
  const srcs = [...s.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(srcs.length > 0);
  for (const src of srcs) assert.ok(src.startsWith('https://joshuasol.com/brand/'), src);
  assert.match(s, /joshua@joshuasol\.com/);
});

test('card pdf has bleed size and two pages', () => {
  const pdf = readFileSync(`${root}print/business-card.pdf`).toString('latin1');
  const [, w, h] = pdf.match(/MediaBox \[0 0 (\d+\.?\d*) (\d+\.?\d*)\]/).map(Number);
  assert.ok(Math.abs(w - 257.95) < 1.5 && Math.abs(h - 172.91) < 1.5, `${w}x${h}`);
  assert.equal(pdf.match(/\/Type \/Page\b/g).length, 2);
});

test('letterhead and email files exist', () => {
  for (const f of ['print/letterhead.pdf', 'print/letterhead.html', 'email/signature.html']) {
    assert.ok(existsSync(root + f), f);
  }
  assert.ok(existsSync(`${pub}email/mark-96.png`), 'signature image is hosted');
  const pdf = readFileSync(`${root}print/letterhead.pdf`).toString('latin1');
  const [, w, h] = pdf.match(/MediaBox \[0 0 (\d+\.?\d*) (\d+\.?\d*)\]/).map(Number);
  assert.ok(Math.abs(w - 595.28) < 1.5 && Math.abs(h - 841.89) < 1.5, `A4: ${w}x${h}`);
});

test('no location or phone in any copy', () => {
  const all = [signatureHtml(), cardFrontHtml(), cardBackHtml(), letterheadHtml(),
    ...Object.values(SOCIAL).map((s) => s.html())].join('\n')
    .replace(/data:[^"')]+/g, ''); // embedded fonts and images aren't copy
  assert.doesNotMatch(all, /\+\d{3}|Lagos|Nigeria|Abuja|phone/i);
  assert.doesNotMatch(all, /\b(delve|tapestry|testament|elevate|unleash|landscape|foster|crucial|vibrant|seamless|game-changer|realm|beacon|pivotal)\b/i);
});
