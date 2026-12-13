/** The home page plus every published case study, so new studies are listed without editing anything. */
import type { APIRoute } from 'astro';
import { listCaseStudies } from '../lib/caseStudies';
import { SITE } from '../config';

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).toString().replace(/\/$/, '');
  const studies = await listCaseStudies({ drafts: false });
  const paths = ['/', ...(studies.length ? ['/case-studies/'] : []), ...studies.map((s) => `/case-studies/${s.id}/`)];
  const urls = paths.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
