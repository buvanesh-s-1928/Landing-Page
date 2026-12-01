// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// The address search engines are told: canonical URL, Open Graph, sitemap, robots.txt and llms.txt.
// On Vercel it is the project's production domain (a custom domain if one is set, else *.vercel.app);
// this needs "Enable access to System Environment Variables" ticked in the project's settings.
// https://vercel.com/docs/environment-variables/system-environment-variables
// Elsewhere it falls back to a placeholder.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = vercelDomain ? `https://${vercelDomain}` : 'https://zaifi.example';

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
