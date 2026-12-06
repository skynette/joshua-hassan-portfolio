// SEO head checks against the built site. Run after `npm run build`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const ROOT = new URL('../../../', import.meta.url).pathname;
const DIST = `${ROOT}dist/`;
const SITE = 'https://joshuasol.com';

const pages = [
  'index.html',
  'work.html',
  ...readdirSync(`${DIST}work`).filter((f) => f.endsWith('.html')).map((f) => `work/${f}`),
  'brand.html',
  '404.html',
].filter((f) => existsSync(DIST + f));

const head = (f) => {
  const h = readFileSync(DIST + f, 'utf8');
  return h.slice(0, h.indexOf('</head>'));
};
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const meta = (h, key) => {
  const tag = [...h.matchAll(/<meta [^>]*>/g)].map((m) => m[0])
    .find((t) => attr(t, 'name') === key || attr(t, 'property') === key);
  return tag && attr(tag, 'content');
};
const link = (h, rel, extra = () => true) =>
  [...h.matchAll(/<link [^>]*>/g)].map((m) => m[0]).filter((t) => attr(t, 'rel') === rel && extra(t));
const inDist = (url) => {
  const p = url.replace(SITE, '').replace(/^\//, '');
  const isFile = (f) => existsSync(f) && statSync(f).isFile();
  return isFile(DIST + p) || isFile(`${DIST + (p || 'index')}.html`);
};
const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('every page has one unique title and a unique description', () => {
  const titles = new Set();
  const descs = new Set();
  for (const f of pages) {
    const h = head(f);
    const t = [...h.matchAll(/<title>([^<]*)<\/title>/g)];
    assert.equal(t.length, 1, `${f}: one <title>`);
    titles.add(t[0][1]);
    const d = meta(h, 'description');
    assert.ok(d && d.trim(), `${f}: description`);
    descs.add(d);
  }
  assert.equal(titles.size, pages.length, 'titles unique');
  assert.equal(descs.size, pages.length, 'descriptions unique');
});

test('every page has an absolute canonical, OG tags with a real image, and a twitter card', () => {
  for (const f of pages) {
    const h = head(f);
    const canon = link(h, 'canonical');
    assert.equal(canon.length, 1, `${f}: one canonical`);
    assert.ok(attr(canon[0], 'href').startsWith(`${SITE}/`), `${f}: canonical absolute`);
    for (const k of ['og:title', 'og:description', 'og:url', 'og:image']) assert.ok(meta(h, k), `${f}: ${k}`);
    const img = meta(h, 'og:image');
    assert.ok(img.startsWith(`${SITE}/`), `${f}: og:image absolute`);
    assert.ok(inDist(img), `${f}: og:image ${img} exists in dist`);
    assert.equal(meta(h, 'twitter:card'), 'summary_large_image', `${f}: twitter:card`);
  }
});

test('every page links the new icons and the manifest, and they exist', () => {
  for (const f of pages) {
    const h = head(f);
    const icons = link(h, 'icon').map((t) => attr(t, 'href'));
    assert.ok(icons.includes('/favicon.svg'), `${f}: favicon.svg`);
    assert.ok(icons.includes('/favicon.ico'), `${f}: favicon.ico`);
    const apple = link(h, 'apple-touch-icon').map((t) => attr(t, 'href'));
    const manifest = link(h, 'manifest').map((t) => attr(t, 'href'));
    assert.equal(manifest.length, 1, `${f}: manifest`);
    for (const u of [...icons, ...apple, ...manifest]) assert.ok(existsSync(DIST + u.slice(1)), `${f}: ${u} exists`);
  }
});

test('only the 404 page is noindex', () => {
  for (const f of pages) {
    const robots = meta(head(f), 'robots') ?? '';
    assert.equal(robots.includes('noindex'), f === '404.html', `${f}: robots "${robots}"`);
  }
});

test('home JSON-LD has a Person and an Organization with a logo', () => {
  const h = head('index.html');
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((m) => [JSON.parse(m[1])].flat())
    .flatMap((o) => o['@graph'] ?? [o]);
  const org = blocks.find((o) => o['@type'] === 'Organization');
  const person = blocks.find((o) => o['@type'] === 'Person');
  assert.ok(person, 'Person');
  assert.ok(org, 'Organization');
  assert.equal(org.name, 'joshuasol');
  assert.ok(inDist(org.logo), `logo ${org.logo} exists`);
  assert.equal(org.founder['@id'], person['@id']);
});

test('project pages carry CreativeWork JSON-LD', () => {
  for (const f of pages.filter((p) => p.startsWith('work/'))) {
    const m = head(f).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(m, `${f}: JSON-LD`);
    const o = JSON.parse(decode(m[1]));
    assert.equal(o['@type'], 'CreativeWork', f);
    assert.ok(o.name && o.description && o.url && o.creator, f);
  }
});

test('sitemap lists every indexable page and nothing that is missing', () => {
  const urls = readFileSync(`${ROOT}public/sitemap.txt`, 'utf8').trim().split('\n');
  for (const u of urls) assert.ok(inDist(u), `sitemap ${u} built`);
  for (const f of pages.filter((p) => p !== '404.html')) {
    const canon = attr(link(head(f), 'canonical')[0], 'href');
    assert.ok(urls.includes(canon), `${canon} in sitemap`);
  }
});

test('every guide download exists', () => {
  assert.ok(existsSync(`${DIST}brand.html`), 'dist/brand.html built');
  const h = readFileSync(`${DIST}brand.html`, 'utf8');
  const refs = [...h.matchAll(/(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
  const brand = refs.filter((r) => r.startsWith('/brand/'));
  assert.ok(brand.length > 60, `links to the kit (${brand.length})`);
  for (const r of brand) assert.ok(statSync(DIST + r.slice(1), { throwIfNoEntry: false })?.isFile(), `${r} exists`);
  const relative = refs.filter((r) => /^(?!\/|https?:|mailto:|#|data:)/.test(r));
  assert.deepEqual(relative, [], 'no relative links');
  const downloads = [...h.matchAll(/<a [^>]*download[^>]*>/g)].map((m) => m[0].match(/href="([^"]*)"/)[1]);
  const kit = (d) => readdirSync(`${DIST}brand/${d}`).map((f) => `/brand/${d}/${f}`);
  assert.ok(!/\/brand\/(print|email)\//.test(h), 'no stationery on the guide');
  assert.match(h, /suggest I endorse you/, 'usage note');
  for (const f of ['logo', 'icons', 'social', 'motion'].flatMap(kit)) {
    assert.ok(downloads.includes(f), `${f} offered as a download`);
  }
});

test('the guide never types the cursor as an underscore, except in its own don\'t', () => {
  const h = readFileSync(`${DIST}brand.html`, 'utf8');
  const body = h.slice(h.indexOf('<body')).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const text = body.replace(/<[^>]*>/g, ' ');
  assert.equal((text.match(/_/g) || []).length, 1, 'one underscore, in the crossed-out example');
  assert.match(body, /class="g-fake"[^>]*>~\/joshuasol_</);
});

test('the site wears the brand: mark in the header, wordmark and brand link in the footer', () => {
  for (const f of pages.filter((p) => p !== 'brand.html')) {
    const h = readFileSync(DIST + f, 'utf8');
    const body = h.slice(h.indexOf('<body'));
    assert.match(body, /<img[^>]*src="\/brand\/logo\/mark\.svg"/, `${f}: mark`);
    if (f === '404.html') continue;
    const header = body.slice(body.indexOf('<header'), body.indexOf('</header>'));
    assert.match(header, /<a[^>]*href="\/"[^>]*>\s*<img[^>]*src="\/brand\/logo\/mark\.svg"/, `${f}: header mark links home`);
    const footer = body.slice(body.indexOf('<footer'), body.indexOf('</footer>'));
    assert.match(footer, /src="\/brand\/logo\/wordmark-dark\.svg"/, `${f}: footer wordmark`);
    assert.match(footer, /href="\/brand"/, `${f}: footer brand link`);
  }
});
