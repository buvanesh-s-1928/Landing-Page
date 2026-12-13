/** The home page, the blog and every published article, each with the date it last changed. */
import type { APIRoute } from 'astro';
import { listCaseStudies, isoDay } from '../lib/caseStudies';
import { SITE } from '../config';

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).toString().replace(/\/$/, '');
  const studies = await listCaseStudies({ drafts: false });
  const changed = (d: (typeof studies)[number]) => isoDay(d.data.updated ?? d.data.date);
  const latest = studies.map(changed).sort().at(-1) ?? isoDay(new Date());
  const pages = [
    ['/', isoDay(new Date())],
    ['/blog/', latest],
    ...studies.map((s) => [`/blog/${s.id}/`, changed(s)]),
  ];
  const urls = pages.map(([p, d]) => `  <url><loc>${base}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
