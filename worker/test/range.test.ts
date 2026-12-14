// Run with: npm run test:worker
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILM_RE, serveRange } from '../range.ts';

const BODY = new Uint8Array(Array.from({ length: 100 }, (_, i) => i));
const asset = () => new Response(BODY, { status: 200, headers: { 'content-type': 'video/mp4', etag: '"x"' } });
const get = (range?: string, method = 'GET') => new Request('https://joshuasol.com/work/404-film.mp4', { method, headers: range ? { range } : {} });
const bytes = async (r: Response) => [...new Uint8Array(await r.arrayBuffer())];

test('only launch films get range handling', () => {
  assert.ok(FILM_RE.test('/work/404-film.mp4'));
  assert.ok(!FILM_RE.test('/work/404'));
  assert.ok(!FILM_RE.test('/CV.pdf'));
  assert.ok(!FILM_RE.test('/work/../x.mp4'));
});

test('no Range header: whole file, advertises byte ranges', async () => {
  const r = await serveRange(get(), asset());
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('accept-ranges'), 'bytes');
  assert.equal((await bytes(r)).length, 100);
});

test('bytes=0-1 (what Safari asks first) returns 206 with the first two bytes', async () => {
  const r = await serveRange(get('bytes=0-1'), asset());
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('content-range'), 'bytes 0-1/100');
  assert.equal(r.headers.get('content-length'), '2');
  assert.equal(r.headers.get('content-type'), 'video/mp4');
  assert.deepEqual(await bytes(r), [0, 1]);
});

test('open-ended and over-long ranges are clamped to the end', async () => {
  const a = await serveRange(get('bytes=90-'), asset());
  assert.equal(a.headers.get('content-range'), 'bytes 90-99/100');
  const b = await serveRange(get('bytes=95-500'), asset());
  assert.deepEqual(await bytes(b), [95, 96, 97, 98, 99]);
});

test('suffix range returns the last N bytes', async () => {
  const r = await serveRange(get('bytes=-3'), asset());
  assert.equal(r.headers.get('content-range'), 'bytes 97-99/100');
  assert.deepEqual(await bytes(r), [97, 98, 99]);
});

test('unsatisfiable or malformed ranges get 416', async () => {
  for (const h of ['bytes=100-', 'bytes=50-10', 'bytes=abc', 'items=0-1', 'bytes=-']) {
    const r = await serveRange(get(h), asset());
    assert.equal(r.status, 416, h);
    assert.equal(r.headers.get('content-range'), 'bytes */100');
  }
});

test('304 and errors from the asset store pass through untouched', async () => {
  const nm = new Response(null, { status: 304 });
  assert.equal(await serveRange(get('bytes=0-1'), nm), nm);
  const nf = new Response('nope', { status: 404 });
  assert.equal(await serveRange(get('bytes=0-1'), nf), nf);
});
