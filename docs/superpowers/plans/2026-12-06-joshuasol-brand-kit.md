# joshuasol Brand Kit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate the full joshuasol brand kit from code (logo system, icons, social, print, motion), publish it at joshuasol.com/brand with a brand guide page, and bring the site's SEO head and icons up to spec.

**Architecture:** A small Node ESM pipeline in `brand/` builds SVG strings in code (mark and lockups, with the wordmark outlined via opentype.js) and renders HTML templates to PNG/PDF with Playwright Chromium. `npm run brand` writes every export into `public/brand/`, which Astro copies to `dist/` and the existing Worker serves. Site pages move to one shared `Head.astro` for SEO. The guide is an Astro page at `/brand`.

**Tech Stack:** Node 25 (ESM, `node:test`), opentype.js, Playwright (Chromium), sharp (already installed), Astro 7, Cloudflare Worker (unchanged).

**Spec:** `docs/superpowers/specs/2026-12-06-joshuasol-brand-kit-design.md`. Read it fully before starting any task.

**Deviation from spec (planner's call):** the guide is an Astro page (`src/pages/brand.astro`), not a standalone `brand/guide/index.html`. That way it shares the site's SEO head, fonts and header, which the user asked for ("proper SEO"). The URL is the same: joshuasol.com/brand.

## Global Constraints

- Branch `feat/brand-kit` off `main`. Commits are authored by `skynette <cutejosh2@gmail.com>`, with no AI attribution or trailers of any kind.
- Colours (verbatim): ink `#0A0A0A`, white `#FFFFFF`, cobalt `#1F3DFF`, lime `#D7FF3A`, grey `#9AA0AD` (`~/` on light), dark-ground grey `#6B7080` (`~/` on dark), panel `#F5F6F8`, mustard `#F2B705`, pink `#FF4FA3`, cyan `#19C2E6`, orange `#FF5A1F`.
- Mark geometry on a 64 grid (verbatim): bg `rect 0,0 64×64 #0A0A0A`; dot `rect x17 y10 9×9 #fff`; stem `path M21.5 25v18c0 5.5-3 8.5-8.5 8.5H8`, stroke `#fff`, width 9, butt caps; cursor `rect x33 y43 22×9 #D7FF3A`.
- Wordmark `~/joshuasol_`: Geist Mono SemiBold 600, tracking -0.03em. The cursor is a bar 0.55em × 0.14em on the baseline, not a glyph. **L3 rule:** the cursor is ink on light grounds and lime on dark grounds. The mark's cursor is always lime.
- Logo SVGs contain no `<text>` elements and always have a `viewBox`.
- Copy: no city, country or phone number anywhere. Use "working worldwide". Email is `joshua@joshuasol.com`. Byline is "Joshua Hassan / Software engineer". Tagline is "Have an idea? Let's build it." HUD line is "SOFTWARE ENGINEER / WORKING WORLDWIDE / JOSHUASOL.COM".
- Banned words in any copy: delve, tapestry, testament, elevate, unleash, landscape, foster, crucial, vibrant, seamless, game-changer, realm, beacon, pivotal.
- No runtime dependencies added to the site. Brand tooling goes in root `devDependencies` only.
- Live site files (`public/favicon.svg`, `public/og.png`, page heads) change only in Task 8, and only after the user approves the contact sheet in Task 7.
- Don't deploy. Deploying is the user's call after review.

## Review Focus

1. **Fonts not loaded when Chromium screenshots,** so banners fall back to Arial. The render must fail loudly instead (Task 3 test `render refuses when Geist is missing`).
2. **Avatar and maskable icons clipped by a circle crop.** Every glyph corner must sit inside the inscribed circle (Task 1 test `avatar glyph fits inside circle`).
3. **Platform UI covering banner content** (LinkedIn/X avatar bottom-left, X mobile top/bottom crop). Content boxes must stay inside the safe rects (Task 4 test `banner content stays in safe zone`).
4. **Email signature broken in Gmail/Outlook.** Gmail strips SVG and `<style>`, and needs absolute https image URLs (Task 5 test `signature is email-client safe`).
5. **`/brand` vs `/brand/` breaking relative download links.** The page builds as `brand.html` (`format: 'file'`), so every download link must be absolute `/brand/...` and exist in `dist/` (Task 9 test `every guide download exists`).

---

## File structure

```
brand/
  src/tokens.mjs        colours, mark geometry, copy strings (single source of truth)
  src/mark.mjs          markSvg(opts) -> string
  src/wordmark.mjs      wordmarkPaths(opts) -> {d, width, height, cursor}, wordmarkSvg(opts) -> string
  src/lockup.mjs        lockupSvg(opts) -> string
  src/pixel-icons.mjs   favicon16Svg(), favicon32Svg() -> string (hand-drawn grid versions)
  src/ico.mjs           icoFromPngs(buffers: Buffer[]) -> Buffer
  src/render.mjs        renderPng(html, {width, height}) -> Buffer, renderPdf(html, {widthMm, heightMm}) -> Buffer, closeBrowser()
  src/templates/social.mjs   SOCIAL: Record<name, {width, height, safe: {x,y,w,h}, html(): string}>
  src/templates/print.mjs    cardFrontHtml(), cardBackHtml(), letterheadHtml()
  src/templates/signature.mjs signatureHtml() -> string
  src/motion.mjs        markBlinkSvg(), wordmarkTypeSvg() -> string
  build.mjs             runs everything, writes public/brand/** and contact-sheet.html
  test/*.test.mjs       node:test suites
public/brand/           exports (committed): logo/, icons/, social/, print/, email/, motion/
src/components/Head.astro   shared SEO head (Task 8)
src/pages/brand.astro       brand guide (Task 9)
```

Root `package.json` scripts to add: `"brand": "node brand/build.mjs"` and `"test:brand": "node --test brand/test/"`.

---

### Task 1: Tooling, tokens and the mark

**Files:**
- Create: `brand/src/tokens.mjs`, `brand/src/mark.mjs`, `brand/test/mark.test.mjs`
- Modify: `package.json` (devDeps `opentype.js`, `playwright`, `@fontsource/geist-mono`, `@fontsource/geist`; scripts above)
- Commit also: `docs/superpowers/specs/2026-12-06-joshuasol-brand-kit-design.md`, this plan, `.gitignore` (already has `.superpowers/`)

**Interfaces:**
- Produces: `tokens.mjs` exports `C` (colour map with the keys `ink white cobalt lime grey greyDark panel mustard pink cyan orange`), `MARK` (geometry above), `COPY` (`byline, tagline, hud, email, url`).
- Produces: `markSvg({ variant = 'primary' | 'black' | 'white', glyphScale = 1, size?: number }) -> string`. `primary` is the full-colour mark. `black` and `white` are a solid square in that colour with the j and cursor knocked out (via a mask), so the silhouette stays the same. `glyphScale` scales the j and cursor group around the centre (32,32) while the field stays full-bleed.

- [ ] **Step 1:** `git checkout -b feat/brand-kit`, then `npm i -D opentype.js playwright @fontsource/geist-mono @fontsource/geist`. Run `npx playwright install chromium` only if launching fails later.
- [ ] **Step 2: Write failing tests** in `brand/test/mark.test.mjs`:
  - `primary mark matches spec geometry`: the output contains `viewBox="0 0 64 64"`, `#0A0A0A`, `#D7FF3A`, and the exact path `M21.5 25v18c0 5.5-3 8.5-8.5 8.5H8`. There's no `<text`.
  - `one-colour marks use a single fill`: the `black` variant's visible fills are only `#0A0A0A` (mask internals excepted), and the `white` variant's are only `#FFFFFF`.
  - `avatar glyph fits inside circle`: with `glyphScale: 0.78`, transform the extreme points (the hook-end stroke corners (8,47) and (8,56), the dot corner (17,10), the cursor corners (55,43) and (55,52)) by the scale about (32,32). Assert each is ≤ 32 from (32,32) minus a 1.5-unit margin. Export `glyphPoints(glyphScale)` from `mark.mjs` for this test.
- [ ] **Step 3:** Run `npm run test:brand`. Expected: FAIL (module not found).
- [ ] **Step 4:** Implement `tokens.mjs` and `mark.mjs`.
- [ ] **Step 5:** Run `npm run test:brand`. Expected: 3 pass.
- [ ] **Step 6: Commit:** "Add brand kit spec, plan and mark generator".

### Task 2: Wordmark and lockups

**Files:** Create `brand/src/wordmark.mjs`, `brand/src/lockup.mjs`, `brand/test/wordmark.test.mjs`

**Interfaces:**
- Consumes: `C`, `COPY`, `markSvg`.
- Produces: `wordmarkPaths({ fontSize = 100 }) -> { prefixD, nameD, cursor: {x, y, w, h}, width, height, baseline }`. It outlines `~/` and `joshuasol` from `node_modules/@fontsource/geist-mono/files/geist-mono-latin-600-normal.woff` with opentype.js, applying tracking -0.03em between glyphs. The cursor sits after `joshuasol` with a 0.04em gap, is 0.55em × 0.14em, and its bottom edge sits **on the baseline**.
- Produces: `wordmarkSvg({ ground = 'light' | 'dark' | 'black' | 'white' }) -> string`. On light: prefix `#9AA0AD`, name ink, cursor ink. On dark: prefix `#6B7080`, name white, cursor lime. `black`/`white` are single-colour (all parts one colour) for one-colour print.
- Produces: `lockupSvg({ layout = 'horizontal' | 'stacked', ground = 'light' | 'dark', byline = false }) -> string`. In horizontal, the mark's height equals the wordmark's cap-height × 1.6 and the gap is half the mark width. In stacked, the mark is centred above with a gap of 0.25 × mark height. The byline is in Geist Mono 500 caps (outlined the same way, from the 500 woff), coloured grey, under the wordmark. Transparent background, with clear space of 9/64 of the mark width on all sides built into the viewBox.

- [ ] **Step 1: Write failing tests:**
  - `wordmark has no live text`: no `<text` in any ground.
  - `L3 cursor colour`: the cursor rect fill is `#0A0A0A` on `light` and `#D7FF3A` on `dark`.
  - `cursor sits on baseline`: `cursor.y + cursor.h === baseline` (±0.01).
  - `lockups include clear space`: parse the viewBox. The mark's x and y offset are ≥ 9/64 × mark width.
- [ ] **Step 2:** Run `npm run test:brand`. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement `wordmark.mjs` and `lockup.mjs`.
- [ ] **Step 4:** Run `npm run test:brand`. Expected: all pass.
- [ ] **Step 5: Commit:** "Add outlined wordmark and lockups".

### Task 3: Render pipeline, logo exports and icons

**Files:** Create `brand/src/render.mjs`, `brand/src/pixel-icons.mjs`, `brand/src/ico.mjs`, `brand/build.mjs` (first version), `brand/test/render.test.mjs`, `brand/test/exports.test.mjs`; output `public/brand/logo/**`, `public/brand/icons/**`

**Interfaces:**
- Produces: `renderPng(html: string, { width, height, transparent = false }) -> Promise<Buffer>`. It uses one shared Chromium page, sets the viewport and `deviceScaleFactor: 1`, waits for `document.fonts.ready`, then **throws** `Error('fonts missing: <family>')` unless `document.fonts.check('600 16px "Geist Mono"')` and `document.fonts.check('700 16px "Geist"')` are both true. Templates load fonts with `@font-face` pointing to `file://` paths of the `@fontsource` woff files. Export a helper `fontFaceCss() -> string` for templates.
- Produces: `renderPdf(html, { widthMm, heightMm }) -> Promise<Buffer>` (`printBackground: true`), plus `closeBrowser()`.
- Produces: `icoFromPngs(pngs: Buffer[]) -> Buffer`, an ICO container with PNG-compressed entries (ICONDIR header plus one ICONDIRENTRY per image). Width and height are read from each PNG's IHDR.
- Produces: `favicon16Svg()` and `favicon32Svg()`, hand-drawn on whole pixels (viewBox `0 0 16 16` / `0 0 32 32`, rects only, `shape-rendering="crispEdges"`). At 16px: black field, white 2px dot, 2px stem with a 1-row hook, 5×2 lime cursor. At 32px, double those.
- `build.mjs` writes:
  - `public/brand/logo/{mark,mark-black,mark-white,wordmark-light,wordmark-dark,wordmark-black,wordmark-white,lockup-h-light,lockup-h-dark,lockup-s-light,lockup-s-dark,lockup-h-light-byline,lockup-h-dark-byline}.svg`
  - a PNG of each at 512/1024/2048 wide as `<name>-<w>.png`. Rasterise SVG with sharp (`density` chosen so the output hits the target width).
  - `public/brand/icons/{favicon.svg (= favicon32Svg scaled, viewBox 32), favicon.ico (16,32,48), apple-touch-icon.png 180, icon-192.png, icon-512.png, icon-maskable-512.png (glyphScale 0.78), site.webmanifest}`
  - The manifest has `name` "joshuasol", `short_name` "joshuasol", `theme_color` `#0A0A0A`, `background_color` `#FFFFFF`, `display` "browser", and the icons listed with `purpose` "any" and "maskable".

- [ ] **Step 1: Write failing tests:**
  - `render refuses when Geist is missing`: `renderPng('<p style="font-family:Arial">x</p>', {width:10,height:10})` rejects with `/fonts missing/`.
  - `render produces exact size`: a template using `fontFaceCss()` returns a PNG whose sharp metadata is 300×100.
  - `ico holds 16 32 48`: parse the ICONDIR count = 3 and the entry sizes [16, 32, 48].
  - `exports exist with exact sizes` (in `exports.test.mjs`, which runs after `npm run brand`): for every file listed above, it exists. Each PNG's width matches its name. apple-touch is 180², icons are 192²/512². No `.svg` in `public/brand/logo` contains `<text`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement `render.mjs`, `ico.mjs`, `pixel-icons.mjs` and `build.mjs` (logo + icons only).
- [ ] **Step 4:** Run `npm run brand && npm run test:brand`. Expected: all pass.
- [ ] **Step 5:** Open `public/brand/icons/favicon.ico` and the 16px PNG zoomed to 800% (a sharp nearest-neighbour resize into the scratchpad) and look at it. The j and cursor must be distinct, with no grey blur pixels.
- [ ] **Step 6: Commit:** "Add render pipeline, logo exports and icon set".

### Task 4: Social and OG images

**Files:** Create `brand/src/templates/social.mjs`, `brand/test/social.test.mjs`; extend `build.mjs`; output `public/brand/social/*.png`

**Interfaces:**
- Consumes: `renderPng`, `fontFaceCss`, `lockupSvg`, `markSvg`, `C`, `COPY`.
- Produces: `SOCIAL` with these entries (name: width×height, safe rect):
  - `avatar`: 1024×1024. Mark with `glyphScale 0.78`, full-bleed. Safe rect: the inscribed circle.
  - `linkedin`: 1584×396, safe `{x: 568, y: 40, w: 976, h: 316}`. The left 568px is reserved for the profile photo on desktop and mobile.
  - `x-header`: 1500×500, safe `{x: 300, y: 90, w: 1150, h: 320}`. Avatar bottom-left, mobile crops top and bottom.
  - `github-header`: 1280×320, safe `{x: 64, y: 40, w: 1152, h: 240}`.
  - `github-preview`: 1280×640, safe `{x: 80, y: 80, w: 1120, h: 480}`. Takes `{title}`, default "joshuasol".
  - `devto-cover`: 1000×420, safe `{x: 60, y: 50, w: 880, h: 320}`. Takes `{title}`, default "Notes from ~/joshuasol".
  - `og-home`: 1200×630. Takes `{headline: "Have an idea? Let's build it."}`.
  - `og-work`: 1200×630. Takes `{headline: "Some of what I've built."}`.
  - `og-brand`: 1200×630. Takes `{headline: "Brand kit"}`. All OG safe rects are `{x: 60, y: 60, w: 1080, h: 510}`.
- Each `html(params?)` returns a full document. Every element meant to be read carries `data-content`, so the test can measure it.
- Look: a white ground with the site's board dot grid (`#CFD3DA` dots at 24px, as on joshuasol.com), the light lockup, the tagline in Geist 700 with tight tracking, and the HUD line in Geist Mono caps. Use one or two flat project-colour blocks echoing the homepage windows. The OG cards carry the headline large plus `joshuasol.com`. No screenshots.

- [ ] **Step 1: Write failing test** `banner content stays in safe zone`. For each entry except avatar, load `html()` in the shared page, collect `getBoundingClientRect()` of every `[data-content]`, and assert each lies inside `safe`. Also assert `exports exist` for `public/brand/social/<name>.png` at the exact sizes.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement `social.mjs`, and add a step to `build.mjs` to render each entry to `public/brand/social/<name>.png`.
- [ ] **Step 4:** Run `npm run brand && npm run test:brand`. Expected: pass.
- [ ] **Step 5: Commit:** "Add social banners and OG cards".

### Task 5: Email signature and print

**Files:** Create `brand/src/templates/signature.mjs`, `brand/src/templates/print.mjs`, `brand/test/business.test.mjs`; extend `build.mjs`; output `public/brand/email/signature.html`, `public/brand/email/mark-96.png`, `public/brand/print/{business-card.pdf,letterhead.pdf,letterhead.html}`

**Interfaces:**
- Produces: `signatureHtml() -> string`. Table-based with inline styles only. The image is `https://joshuasol.com/brand/email/mark-96.png` at `width="48" height="48"`. The text stack is `Geist, Helvetica, Arial, sans-serif`, with lines for name, "Software engineer", a joshuasol.com link and a joshua@joshuasol.com mailto link.
- Produces: `cardFrontHtml()` and `cardBackHtml()` at 91×61mm (85×55 + 3mm bleed each side), with content inside a 5mm inset from the trim. The front is the mark centred on ink. The back is the light wordmark, name, title, joshuasol.com and email. The build merges them into a 2-page `business-card.pdf` (render each page, then join with one `renderPdf` of a 2-page document using `@page { size: 91mm 61mm }` and page breaks).
- Produces: `letterheadHtml() -> string`, A4 with the lockup top-left, the HUD line top-right, and a footer with url and email. The PDF is the same document.

- [ ] **Step 1: Write failing tests:**
  - `signature is email-client safe`: no `<svg`, no `<style`, no `class=`. Every `src` starts with `https://joshuasol.com/brand/`, and it contains `joshua@joshuasol.com`.
  - `card pdf has bleed size and two pages`: the PDF bytes match `/MediaBox \[0 0 (\d+\.?\d*) (\d+\.?\d*)\]/` with ≈ 257.95 × 172.91 pt (±1), and the count of `/Type /Page\b` is 2.
  - `no location or phone in any copy`: across all template output, there's no match for `/\+\d{3}|Lagos|Nigeria|Abuja|phone/i`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement and wire into `build.mjs`.
- [ ] **Step 4:** Run `npm run brand && npm run test:brand`. Expected: pass.
- [ ] **Step 5: Commit:** "Add email signature, business card and letterhead".

### Task 6: Motion

**Files:** Create `brand/src/motion.mjs`, `brand/test/motion.test.mjs`; output `public/brand/motion/{mark-blink.svg,wordmark-type.svg}`

**Interfaces:**
- Produces: `markBlinkSvg()`. This is the primary mark with `<animate attributeName="opacity" values="1;0" dur="1.1s" calcMode="discrete" repeatCount="indefinite">` on the cursor.
- Produces: `wordmarkTypeSvg({ ground = 'light' })`. Embedded CSS reveals the glyph paths left to right (each outlined glyph is its own `<path>`, with staggered `animation-delay` of 60ms, steps, no easing), after which the cursor blinks. Wrap the animation in `@media (prefers-reduced-motion: no-preference)`, so reduced-motion viewers see the full static wordmark.

- [ ] **Step 1: Write failing tests:** `blink is discrete`: contains `calcMode="discrete"` and `dur="1.1s"`. `type-on respects reduced motion`: the keyframes appear only inside `prefers-reduced-motion: no-preference`, with no `<text`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement and wire into `build.mjs`.
- [ ] **Step 4:** Run `npm run brand && npm run test:brand`. Expected: pass.
- [ ] **Step 5: Commit:** "Add animated mark and wordmark".

### Task 7: Contact sheet and user approval (checkpoint)

**Files:** extend `build.mjs` to write `brand/contact-sheet.html` (gitignored, add to `.gitignore`)

- [ ] **Step 1:** Generate a contact sheet showing every export at 100%. Include the 16px favicon also at 800% nearest-neighbour, the avatar inside a circle mask, each banner with its safe rect outlined (dashed, toggleable), the card front/back, and the signature as it renders.
- [ ] **Step 2:** Screenshot the sheet (`renderPng`, full page) and check it yourself against the spec's anti-goals: fallback fonts, mush at 16px, clipping, location or phone, banned words.
- [ ] **Step 3:** Show the sheet to the user in the visual companion browser (push it as a new screen) and **stop until they approve**. Apply requested changes in the owning task's module, rerun `npm run brand && npm run test:brand`, and commit each change as "Brand kit: <change>".

### Task 8: Shared SEO head, new icons and OG on the site

**Files:**
- Create: `src/components/Head.astro`, `brand/test/seo.test.mjs`
- Modify: `src/pages/index.astro:70-90` (head), `src/layouts/Work.astro:17-35` (head), `src/pages/404.astro:8-11`, `src/pages/work/[slug].astro` (pass `ogImage`/`type` if needed), `public/sitemap.txt`, `public/robots.txt` (already lists the sitemap, so keep it)
- Replace: `public/favicon.svg` ← `public/brand/icons/favicon.svg`. Add `public/favicon.ico` (copy from icons, since browsers request it at the root). Delete `public/og.png` and `public/work/og.png` (OG now points at `/brand/social/og-*.png`).

**Interfaces:**
- Produces: `Head.astro` props `{ title: string; description: string; path: string; ogImage?: string /* site path, default '/brand/social/og-home.png' */; ogType?: 'website' | 'article'; noindex?: boolean; jsonLd?: object | object[] }`. It renders charset, viewport, title, description, canonical (`https://joshuasol.com` + path), robots noindex when set, theme-color `#ffffff`, icon links (`/favicon.ico` sizes 48x48, `/favicon.svg` type svg, `/brand/icons/apple-touch-icon.png`), the manifest `/brand/icons/site.webmanifest`, the view-transition inline style, og:type/url/title/description/image (absolute)/image:width 1200/image:height 630/site_name "joshuasol", twitter:card `summary_large_image`, twitter:site `@cut3josh`, and the JSON-LD script(s). It also imports the fonts and stylesheet the page already uses (each page keeps its own CSS imports, and Head only takes over the `<head>` tags).
- JSON-LD on home: the existing Person plus `image: https://joshuasol.com/brand/logo/mark-512.png`, `email: mailto:joshua@joshuasol.com`, and an Organization `{ name: 'joshuasol', url, logo: …/mark-512.png, email, founder: {@id of Person}, sameAs }`, linked by `@id`. On `/work/<slug>`: CreativeWork `{ name, description: p.line, url: p.url, creator: Person @id }`.
- Page OG images: home → `og-home`, `/work` and project pages → `og-work`, `/brand` → `og-brand`.

- [ ] **Step 1: Write failing test** `brand/test/seo.test.mjs` (run after `npm run build`). For each of `dist/index.html`, `dist/work.html`, every `dist/work/*.html`, `dist/brand.html` (from Task 9, skipped until it exists) and `dist/404.html`:
  - exactly one `<title>`, unique across pages
  - a description meta that is non-empty and unique
  - `link rel="canonical"` absolute
  - og:title/description/url/image, where the image is absolute and its file exists in `dist/` once the domain prefix is stripped
  - twitter:card
  - icon links to `/favicon.svg` and `/favicon.ico`, plus the manifest, all of which exist in `dist/`
  - 404 has `noindex` and the others don't
  - home's JSON-LD parses and contains an `Organization` with `logo`
  - every URL in `public/sitemap.txt` maps to a built file, and every indexable page is listed
- [ ] **Step 2:** Run `npm run build && node --test brand/test/seo.test.mjs`. Expected: FAIL (old favicon links, no manifest, no Organization).
- [ ] **Step 3:** Implement `Head.astro`, switch the three heads to it, swap the favicon and OG files, and add `https://joshuasol.com/brand` to the sitemap.
- [ ] **Step 4:** Run `npm run check && npm run build && node --test brand/test/seo.test.mjs`. Expected: all pass. Diff `dist/index.html` `<body>` against `main`'s build: identical, so no copy or layout changes.
- [ ] **Step 5: Commit:** "Share one SEO head and switch the site to the new icons and OG cards".

### Task 9: Brand guide page at /brand

**Files:** Create `src/pages/brand.astro`, `src/styles/brand.css`; modify `brand/test/seo.test.mjs` (add the guide test)

**Interfaces:**
- Consumes: `Head.astro` (`path: '/brand'`, `ogImage: '/brand/social/og-brand.png'`, title "Brand · joshuasol", description "The joshuasol brand kit: logo, colours, type, voice and downloads.").
- The page is built in the site's own look (header strip, `wrap`, Geist / Geist Mono, sharp corners) and reuses `site.css`. Sections, in order:
  1. Logo (mark, wordmark, lockups on light and dark)
  2. Clear space and minimum size (drawn diagram: 9/64 rule, 16px mark, 80px wordmark)
  3. Cursor rule (L3, plus motion: discrete 1.1s blink, static in print and favicons)
  4. Don'ts (no recolouring beyond L3, no lime cursor on light, no stretching, no cobalt cursor, no font-underscore cursor, nothing in the clear space), each shown as a small crossed-out example
  5. Colour (swatches with hex and RGB, from `brand/src/tokens.mjs` imported at build time)
  6. Type (Geist / Geist Mono, OFL)
  7. Voice (3–4 lines plus do/don't examples drawn from the site's copy)
  8. Studio extension (`~/joshuasol/tender_`, the cursor in the product colour)
  9. Downloads (every file in `public/brand/` grouped as logo / icons / social / print / email / motion, with absolute `/brand/...` hrefs and the `download` attribute)
- The logo images on the page are `<img src="/brand/logo/*.svg">`, not inline copies.

- [ ] **Step 1: Write failing test** `every guide download exists`. In `dist/brand.html`, every `href`/`src` starting with `/brand/` resolves to a file in `dist/`, and none are relative. Also un-skip the `dist/brand.html` head checks from Task 8.
- [ ] **Step 2:** Run `npm run build && node --test brand/test/seo.test.mjs`. Expected: FAIL (no page).
- [ ] **Step 3:** Implement the page.
- [ ] **Step 4:** Run `npm run check && npm run build && node --test brand/test/`. Expected: all pass.
- [ ] **Step 5:** Screenshot `/brand` at 1440 and 390 widths from `npm run preview` and look at it for overflow and broken images.
- [ ] **Step 6: Commit:** "Add the brand guide at /brand".

### Task 10: End-to-end check and handoff

- [ ] **Step 1:** Run `npm run preview` (wrangler dev). `curl -sI` each of `/brand`, `/brand/`, `/favicon.ico`, `/brand/icons/site.webmanifest`, `/brand/social/og-home.png` and `/brand/email/mark-96.png`. Expected: 200, or a single 30x to a 200. `curl -s /` head contains the new icon and OG tags.
- [ ] **Step 2:** Run an independent review pass on the branch (`/code-review` or a fresh reviewer agent) and fix any real findings.
- [ ] **Step 3:** Ask the user whether to place the finished kit on the Pencil canvas (spec: optional, ask first). Append the worklog entry. Report to the user what changed, how it was verified, where to look closely (`Head.astro`, `render.mjs` font guard, `wordmark.mjs` outlining), and that nothing is deployed or pushed.
