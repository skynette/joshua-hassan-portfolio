// Renders HTML to PNG or PDF in headless Chromium. Fonts are embedded as data URLs, and a render
// fails loudly if Geist or Geist Mono didn't load, so nothing ships in a fallback font.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
let css;
let browser;
let page;

const dataUrl = (pkg, file) =>
  `url(data:font/woff2;base64,${readFileSync(require.resolve(`${pkg}/files/${file}`)).toString('base64')}) format('woff2')`;

/** @font-face rules for Geist (100–900) and Geist Mono (100–900), embedded. */
export function fontFaceCss() {
  css ??= `@font-face{font-family:'Geist';font-weight:100 900;font-style:normal;src:${dataUrl('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2')}}` +
    `@font-face{font-family:'Geist Mono';font-weight:100 900;font-style:normal;src:${dataUrl('@fontsource-variable/geist-mono', 'geist-mono-latin-wght-normal.woff2')}}`;
  return css;
}

async function getPage() {
  browser ??= await chromium.launch();
  page ??= await browser.newPage();
  return page;
}

async function load(html, width, height) {
  const p = await getPage();
  await p.setViewportSize({ width, height });
  await p.setContent(html, { waitUntil: 'load' });
  const missing = await p.evaluate(async () => {
    const out = [];
    for (const [font, family] of [['600 16px "Geist Mono"', 'Geist Mono'], ['700 16px "Geist"', 'Geist']]) {
      const faces = await document.fonts.load(font);
      if (!faces.length) out.push(family);
    }
    await document.fonts.ready;
    return out;
  });
  if (missing.length) throw new Error(`fonts missing: ${missing.join(', ')}`);
  return p;
}

/** @returns {Promise<Buffer>} a PNG of exactly width × height. */
export async function renderPng(html, { width, height, transparent = false }) {
  const p = await load(html, width, height);
  return p.screenshot({ clip: { x: 0, y: 0, width, height }, omitBackground: transparent, type: 'png' });
}

/** @returns {Promise<Buffer>} a PDF whose pages are widthMm × heightMm. */
export async function renderPdf(html, { widthMm, heightMm }) {
  const p = await load(html, 800, 600);
  return p.pdf({ width: `${widthMm}mm`, height: `${heightMm}mm`, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
}

/** Bounding boxes of every element matching `selector`, after fonts load. */
export async function measureRects(html, { width, height }, selector) {
  const p = await load(html, width, height);
  // $$eval is Playwright's query-and-map helper; it runs the fixed callback below, not a string.
  return p.$$eval(selector, (els) => els.map((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, text: (el.textContent || el.getAttribute('alt') || '').trim().slice(0, 40) };
  }));
}

/** Full-page PNG at a fixed width (for the contact sheet). */
export async function renderFullPage(html, { width }) {
  const p = await load(html, width, 800);
  return p.screenshot({ fullPage: true, type: 'png' });
}

export async function closeBrowser() {
  await browser?.close();
  browser = undefined;
  page = undefined;
}
