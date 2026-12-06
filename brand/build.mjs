// npm run brand — regenerates every brand export into public/brand/.
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { C } from './src/tokens.mjs';
import { markSvg } from './src/mark.mjs';
import { wordmarkSvg } from './src/wordmark.mjs';
import { lockupSvg } from './src/lockup.mjs';
import { favicon16Svg, favicon32Svg, AVATAR_SCALE, MASKABLE_SCALE } from './src/icons.mjs';
import { icoFromPngs } from './src/ico.mjs';
import { closeBrowser, renderPng, renderPdf } from './src/render.mjs';
import { signatureHtml } from './src/templates/signature.mjs';
import { cardHtml, letterheadHtml, CARD } from './src/templates/print.mjs';
import { SOCIAL } from './src/templates/social.mjs';
import { markBlinkSvg, wordmarkTypeSvg, wordmarkBlinkSvg } from './src/motion.mjs';
import { contactSheet } from './contact-sheet.mjs';

const OUT = new URL('../public/brand/', import.meta.url).pathname;
// Stationery (letterhead, business card, signature) is for Joshua only, so it stays out of public/.
const PRIVATE = new URL('./private/', import.meta.url).pathname;
const dir = (d, root = OUT) => (mkdirSync(root + d, { recursive: true }), root + d + '/');

/** Rasterise an SVG string to a PNG `width` px wide (height follows the viewBox). */
export async function svgToPng(svg, width) {
  const vbW = Number(svg.match(/viewBox="0 0 ([\d.]+)/)[1]);
  const density = Math.min(2400, Math.max(72, (72 * width) / vbW * 1.5));
  return sharp(Buffer.from(svg), { density }).resize({ width }).png().toBuffer();
}

async function logos() {
  const d = dir('logo');
  const files = {
    mark: markSvg(),
    'mark-black': markSvg({ variant: 'black' }),
    'mark-white': markSvg({ variant: 'white' }),
    'wordmark-light': wordmarkSvg({ ground: 'light' }),
    'wordmark-dark': wordmarkSvg({ ground: 'dark' }),
    'wordmark-black': wordmarkSvg({ ground: 'black' }),
    'wordmark-white': wordmarkSvg({ ground: 'white' }),
    'lockup-h-light': lockupSvg({ layout: 'horizontal', ground: 'light' }),
    'lockup-h-dark': lockupSvg({ layout: 'horizontal', ground: 'dark' }),
    'lockup-s-light': lockupSvg({ layout: 'stacked', ground: 'light' }),
    'lockup-s-dark': lockupSvg({ layout: 'stacked', ground: 'dark' }),
    'lockup-h-light-byline': lockupSvg({ layout: 'horizontal', ground: 'light', byline: true }),
    'lockup-h-dark-byline': lockupSvg({ layout: 'horizontal', ground: 'dark', byline: true }),
  };
  for (const [name, svg] of Object.entries(files)) {
    writeFileSync(`${d}${name}.svg`, svg);
    for (const w of [512, 1024, 2048]) writeFileSync(`${d}${name}-${w}.png`, await svgToPng(svg, w));
  }
}

async function icons() {
  const d = dir('icons');
  writeFileSync(`${d}favicon.svg`, favicon32Svg());
  const px = async (svg, n) => sharp(Buffer.from(svg), { density: 72 * 8 }).resize(n, n, { kernel: 'nearest' }).png().toBuffer();
  const ico = icoFromPngs([await px(favicon16Svg(), 16), await px(favicon32Svg(), 32), await svgToPng(markSvg(), 48)]);
  writeFileSync(`${d}favicon.ico`, ico);
  writeFileSync(`${d}favicon-16.png`, await px(favicon16Svg(), 16));
  writeFileSync(`${d}favicon-32.png`, await px(favicon32Svg(), 32));
  writeFileSync(`${d}apple-touch-icon.png`, await svgToPng(markSvg(), 180));
  writeFileSync(`${d}icon-192.png`, await svgToPng(markSvg(), 192));
  writeFileSync(`${d}icon-512.png`, await svgToPng(markSvg(), 512));
  writeFileSync(`${d}icon-maskable-512.png`, await svgToPng(markSvg({ glyphScale: MASKABLE_SCALE }), 512));
  writeFileSync(`${d}avatar.svg`, markSvg({ glyphScale: AVATAR_SCALE }));
  writeFileSync(`${d}site.webmanifest`, JSON.stringify({
    name: 'joshuasol',
    short_name: 'joshuasol',
    start_url: '/',
    display: 'browser',
    theme_color: C.ink,
    background_color: C.white,
    icons: [
      { src: '/brand/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2) + '\n');
}

async function social() {
  const d = dir('social');
  for (const [name, s] of Object.entries(SOCIAL)) {
    writeFileSync(`${d}${name}.png`, await renderPng(s.html(), { width: s.width, height: s.height }));
  }
}

async function business() {
  writeFileSync(`${dir('email')}mark-96.png`, await svgToPng(markSvg(), 96)); // the signature loads it from the site
  writeFileSync(`${dir('email', PRIVATE)}signature.html`, signatureHtml());
  const p = dir('print', PRIVATE);
  writeFileSync(`${p}business-card.pdf`, await renderPdf(cardHtml(), CARD));
  writeFileSync(`${p}letterhead.html`, letterheadHtml());
  writeFileSync(`${p}letterhead.pdf`, await renderPdf(letterheadHtml(), { widthMm: 210, heightMm: 297 }));
}

async function motion() {
  const d = dir('motion');
  writeFileSync(`${d}mark-blink.svg`, markBlinkSvg());
  writeFileSync(`${d}wordmark-type.svg`, wordmarkTypeSvg({ ground: 'light' }));
  writeFileSync(`${d}wordmark-type-dark.svg`, wordmarkTypeSvg({ ground: 'dark' }));
  writeFileSync(`${d}wordmark-blink.svg`, wordmarkBlinkSvg({ ground: 'light' }));
  writeFileSync(`${d}wordmark-blink-dark.svg`, wordmarkBlinkSvg({ ground: 'dark' }));
}

export const steps = [logos, icons, social, business, motion, contactSheet];

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    for (const step of steps) {
      await step();
      console.log(`brand: ${step.name} done`);
    }
  } finally {
    await closeBrowser();
  }
}
