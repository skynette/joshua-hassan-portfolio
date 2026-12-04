// @ts-check
import { defineConfig } from 'astro/config';

// Static build; the Cloudflare Worker in worker/ serves dist/ and handles /api/contact.
export default defineConfig({
  site: 'https://joshuasol.com',
  trailingSlash: 'ignore',
  // Pages build as /work/tender.html, so /work/tender is served without a trailing-slash redirect.
  build: { format: 'file' },
});
