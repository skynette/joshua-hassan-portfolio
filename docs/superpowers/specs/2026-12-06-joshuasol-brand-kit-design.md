# joshuasol brand kit: design

Date: 2026-12-06. Repo: joshua-hassan-portfolio (joshuasol.com, Astro on a Cloudflare Worker).

## Intent

Joshua Hassan freelances as a full-stack and web3 engineer under the name **joshuasol**, and will later turn it into a studio that sits above his products (Tender, Trimfile, Quiz Rally, Layerbase, ...). He wants a complete brand kit: logo, banners and everything else a brand needs, so he shows up the same way everywhere clients meet him.

The brand must work for a solo freelancer today and still hold up as a studio name later. So the identity can't depend on his face or full name, and the mark must sit comfortably next to product logos.

## Goals

- One logo system (mark + wordmark + lockups) in every variant a freelancer needs.
- Ready-to-upload assets at each platform's exact size, for the platforms he actually uses.
- A brand guide that someone else (a collaborator, a future studio hire) could follow without asking.
- Everything regenerates from source with one command, so changing a colour or tagline is a one-line edit.

## Non-goals

- No new studio sub-brand yet. The studio extension pattern is described (below) but not designed out.
- No product logos (Tender etc. keep their own brands).
- No redesign of joshuasol.com beyond swapping the favicon and OG images and adding the static `/brand/` folder.
- No .ai/.fig/Canva source files.

## Anti-goals (failure even if it "works")

- Looks like a generic template or a different person's brand. It must read as the same world as joshuasol.com: white ground, black ink, cobalt actions, lime accent, Geist + Geist Mono, sharp corners, mono HUD labels.
- Text in a logo that renders in a fallback font because Geist isn't installed on the viewer's machine.
- A mark that turns to mush at 16px or inside a circular avatar crop.
- Names a location (the site's digital-nomad rule: "working worldwide", never a city or country), or shows a phone number.
- Corporate, AI-sounding copy. Voice is direct and plain, like the site ("Have an idea? Let's build it.").

## Decisions made with the user

- Audience: freelance now, studio later.
- Wordmark text: **joshuasol** (not "Joshua Hassan"). His name appears as a byline: "Joshua Hassan / Software engineer".
- Mark: **B1, "the prompt"**. A black square (`#0A0A0A`) with a white lowercase j (a square dot, a vertical stem with a hook to the left) and a lime `#D7FF3A` underscore cursor to the right of the j, sitting on the baseline. Source geometry on a 64×64 grid:
  - background `rect 0,0 64×64 #0A0A0A`
  - j dot `rect x17 y10 9×9 #fff`
  - j stem `path M21.5 25 v18 c0 5.5 -3 8.5 -8.5 8.5 H8`, stroke `#fff`, width 9, butt caps
  - cursor `rect x33 y43 22×9 #D7FF3A`
  - The cursor blinks (on/off, ~1.1s, hard steps, no fade) in motion uses only. Favicons, print and static images show it on.
- Wordmark: **W3, "path prefix"**. `~/joshuasol_` set in Geist Mono SemiBold (600), tracking about -0.03em. `~/` is grey (`#9AA0AD` on white; a lighter grey on black), `joshuasol` is ink (or white when reversed), and `_` is the cursor: a bar about 0.55em wide and 0.14em tall sitting on the baseline, not a font underscore. It blinks in motion uses only.
- Cursor colour rule (**L3**, user's choice): the wordmark cursor is **ink `#0A0A0A` on light grounds and lime `#D7FF3A` on dark grounds**. Lime on white is about 1.2:1 contrast and disappears. The mark's own cursor is always lime, because the mark always has its black field.
- Production method: **code-first** (chosen over Canva and Pencil for exactness, low cost and easy regeneration). Optionally, place the finished kit on the Pencil canvas once at the end. Ask before doing that.
- "Green cursor" means the existing lime `#D7FF3A`.
- Hosting (user's choice): the guide and all exports are public static files on **joshuasol.com/brand** (`public/brand/` in the Astro build, guide at `/brand/`). The email-signature PNG is served from there.

## Approaches considered

1. **Code-first (picked):** SVG masters, wordmark text converted to outlines, HTML templates for raster assets rendered to PNG/PDF by a headless-browser script, all in `brand/` with `npm run brand`. Exact, cheap and repeatable. Edits go through code.
2. **Canva:** a brand kit plus designs in Canva. Easy for the user to hand-edit, but less vector precision, harder exact sizing and more expensive per asset.
3. **Pencil canvas:** frames beside the site design. One visual file, but the most token-expensive, and still needs an export step.

## Palette and type (from the live site; the kit must not drift from it)

| Token | Hex | Use |
|---|---|---|
| ink | `#0A0A0A` | mark background, text |
| white | `#FFFFFF` | ground, reversed text |
| cobalt | `#1F3DFF` | actions and links. Not used in the logo, so it stays free for CTAs |
| lime | `#D7FF3A` | the cursor. Accent only, never body text on white |
| grey | `#9AA0AD` | `~/` prefix, secondary labels |
| panel | `#F5F6F8` | boards and panels |
| project accents | mustard `#F2B705`, pink `#FF4FA3`, cyan `#19C2E6`, orange `#FF5A1F` | product colours (Tender, Trimfile, Quiz Rally, Layerbase). Used in banners only as supporting colour blocks |

Type: Geist (display/body) and Geist Mono (wordmark, labels). Both are OFL. The site loads them from `@fontsource-variable`.

## Deliverables

All under `brand/`. Sources are committed, and so are the exports (so they can be grabbed from GitHub without running anything).

**Logo system** (SVG + PNG at 512/1024/2048, transparent where the variant has no background):
- Mark: primary (black), plus a 1-colour black version and a 1-colour white version for embossing, stamps and single-colour print.
- Wordmark `~/joshuasol_`: on light, on dark, 1-colour black, 1-colour white.
- Lockups: horizontal (mark + wordmark) and stacked (mark above wordmark), each on light and dark. Optional byline version with "Joshua Hassan / Software engineer" in Geist Mono caps beneath.
- Clear space rule: one j-dot width (9/64 of the mark) on all sides. Minimum size: mark 16px; wordmark 80px wide.
- One-colour marks (builder's call, recorded here): a solid square with the j and cursor knocked out, so the square silhouette stays the same in every version. Not a bare j and cursor.

**Icons:** `favicon.svg` (replaces `public/favicon.svg`), `favicon.ico` (16/32/48), `apple-touch-icon.png` 180, `icon-192.png`, `icon-512.png`, maskable 512 (mark inside the safe zone), `site.webmanifest`.

**Social** (only for platforms the site links to: GitHub, LinkedIn, X, dev.to):
- Avatar 1024×1024. The black field fills the canvas, and the j and cursor are scaled to about 78% and centred so a circle crop doesn't clip the hook (at full bleed the hook corner sits outside the circle). The maskable icon follows the same rule. (Builder's call.)
- LinkedIn banner 1584×396. X header 1500×500. Keep the content clear of the avatar overlap and mobile crop zones on both.
- GitHub profile README header 1280×320, and a GitHub repo social preview template 1280×640.
- dev.to article cover template 1000×420 (title as a variable).
- Banner content: the wordmark lockup (cursor follows the L3 rule), the line "Have an idea? Let's build it.", a mono HUD line ("SOFTWARE ENGINEER / WORKING WORLDWIDE / JOSHUASOL.COM"), on the site's look (white or ink ground, optional board dot grid, flat colour blocks echoing the project windows). One layout per platform, light by default.

**Site:** new `og.png` 1200×630 for home and `work/og.png`. These are designed brand cards with a cursor and headline, replacing the current hero screenshot. Also new favicon set wired into `src/pages/index.astro`, `src/layouts/Work.astro` and `src/pages/404.astro` (`<link rel="icon">`, apple-touch-icon, manifest). The site code changes are this and the `public/brand/` folder (static files only; the guide is indexable, see SEO). Each goes in its own commit.

**Business:**
- Email signature: an HTML snippet (table-based, inline styles, the mark as a hosted PNG on joshuasol.com, no web fonts assumed). Lines: name, "Software engineer", joshuasol.com, and joshua@joshuasol.com.
- Business card 85×55 mm, print-ready PDF with 3 mm bleed: front is the mark on ink, back is the wordmark, name, title, joshuasol.com and joshua@joshuasol.com. No phone number.
- Letterhead / invoice-proposal header: an A4 PDF template and an HTML version.

**Brand guide:** a single self-contained HTML page, source at `brand/guide/index.html`, copied with the exports to `public/brand/` and served at joshuasol.com/brand. Download links are relative to `/brand/`. It covers the logo, clear space, minimum size, do's and don'ts (no recolouring beyond the ink/lime cursor rule, no lime cursor on light grounds, no stretching, no cobalt cursor, no font-underscore cursor, nothing placed in the clear space), colour (hex/RGB), type, the voice in a few lines with examples, the cursor motion rule, and a download list. Because it's public at joshuasol.com/brand, no separate artifact is needed.

**Motion (small):** an animated SVG of the mark with a blinking cursor (for web use), and a short type-on reveal of `~/joshuasol_` as an animated SVG/CSS snippet. No video.

## SEO (user asked: "make sure the site has proper SEO")

- `/brand/` is indexable: unique title and description, canonical, OG and Twitter tags with its own 1200×630 card, and an entry in `public/sitemap.txt`.
- While wiring the new favicon and OG images, audit the head of every page (home, /work, /work/<project>, /brand, 404). Each page must have a unique title and description, a canonical link, og:title, og:description, og:image (absolute URL, with width and height), og:url, og:type and twitter:card. Icons and the manifest must be linked, and theme-color set. 404 stays noindex.
- Structured data: the home page's existing Person JSON-LD gets `image`/`logo` pointing at the hosted mark, and an Organization (or ProfessionalService) node for joshuasol with `logo`, `url`, `email` and `sameAs`. Project pages get CreativeWork if they don't have it.
- `robots.txt` references the sitemap, and the sitemap lists every indexable URL.
- Verify with the built `dist/` HTML (grep the head tags per page) and a local `wrangler dev` check. Fix gaps found, but don't change copy or layout.

## Studio extension (pattern only, not built now)

Product paths extend the wordmark: `~/joshuasol/tender_`. The cursor takes the product's accent colour in product contexts and stays lime for joshuasol itself. Mention this in the guide as the future rule.

## Constraints

- The wordmark must be outlined paths in every exported SVG/PDF, with no live text. Use a static Geist Mono SemiBold (OFL, from vercel/geist-font releases or Google Fonts) to outline.
- The master's 9-unit stem can't land on whole pixels at 16 or 32px, so draw dedicated pixel-grid versions for the 16 and 32px favicon/ICO sizes (builder's call). Everything at 48px and above, including apple-touch-icon, scales from the master.
- Banners must keep important content inside each platform's safe zone.
- Don't add runtime dependencies to the site. Build tooling for `brand/` goes in devDependencies or a separate `brand/package.json`.
- No secrets. The business email joshua@joshuasol.com is public and fine to commit (user-provided).

## Left to the builder

The render pipeline (Playwright or another headless renderer), the outlining tool (opentype.js, fonttools or similar), file and folder names inside `brand/`, exact banner compositions within the content and look rules above, ICO generation, and how `npm run brand` is wired.

## Verification

- Visually check every export (screenshot contact sheet) at 100%, plus a 16px favicon zoom and the avatar inside a circle mask.
- Validate the SVGs (no `<text>` elements in logo files, viewBox present).
- Run `npm run check` and `npm run build` after the site favicon/OG change. Check `dist/` has the new files, then run a local `wrangler dev` and view the head tags.
- Ask the user to approve the final contact sheet before touching the live site files.
