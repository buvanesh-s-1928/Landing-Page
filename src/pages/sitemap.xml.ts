/** The home page, the blog and every published article, so new ones are listed without editing anything. */
import type { APIRoute } from 'astro';
import { isoDay, listCaseStudies } from '../lib/caseStudies';
import { SITE } from '../config';

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).toString().replace(/\/$/, '');
  const studies = await listCaseStudies({ drafts: false });
  const newest = studies.map((s) => isoDay(s.data.updated ?? s.data.date)).sort().pop();
  const pages: [path: string, lastmod?: string][] = [
    ['/'],
    ['/blog/', newest],
    ...studies.map((s): [string, string] => [`/blog/${s.id}/`, isoDay(s.data.updated ?? s.data.date)]),
  ];
  const urls = pages.map(([p, d]) => `  <url><loc>${base}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
