# joshuasol.com

Personal site of Joshua Hassan. Astro static build served by a Cloudflare Worker.

- `src/pages/index.astro`: the home page. Motion lives in `src/scripts/motion.ts` (scroll-scrubbed, reverses on scroll up, respects reduced motion).
- `src/scripts/contact.ts`: contact form in the browser.
- `worker/index.ts`: serves `dist/`, redirects `www` to the apex, and handles `POST /api/contact`, which emails the enquiry through Cloudflare Email Service to the address in the `CONTACT_TO` secret.

## Develop

```sh
npm install
npm run dev        # Astro dev server, no /api/contact
npm run preview    # build + wrangler dev (Worker + contact endpoint; email is simulated locally)
npm run check      # astro check + Worker typecheck
```

Local Worker secrets go in `.dev.vars` (ignored): `CONTACT_TO=you@example.com`.

## Deploy

```sh
npx wrangler secret put CONTACT_TO   # once: a verified Email Routing destination
npm run deploy
```
