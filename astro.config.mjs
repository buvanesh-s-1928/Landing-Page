// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// TODO: set to the production origin before deploying (used for canonical URL, Open Graph and sitemap).
const SITE_URL = 'https://zaifi.example';

export default defineConfig({
  site: SITE_URL,
  integrations: [react()],
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 900,
    },
  },
});
