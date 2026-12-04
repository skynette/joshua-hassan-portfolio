// @ts-check
import { defineConfig } from 'astro/config';

// Static build; the Cloudflare Worker in worker/ serves dist/ and handles /api/contact.
export default defineConfig({
  site: 'https://joshuasol.com',
  trailingSlash: 'ignore',
  // Pages build as /studio/tender.html so the Worker can serve them at studio.joshuasol.com/tender without redirects.
  build: { format: 'file' },
});
