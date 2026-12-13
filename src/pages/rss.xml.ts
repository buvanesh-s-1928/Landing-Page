/** RSS 2.0 feed of the published articles. */
import type { APIRoute } from 'astro';
import { listCaseStudies } from '../lib/caseStudies';
import { SITE } from '../config';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).toString().replace(/\/$/, '');
  const items = (await listCaseStudies({ drafts: false }))
    .map((s) => {
      const url = `${base}/blog/${s.id}/`;
      return `<item><title>${esc(s.data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${s.data.date.toUTCString()}</pubDate><category>${s.data.category}</category><description>${esc(s.data.description)}</description></item>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n<title>${SITE.name} blog</title><link>${base}/blog/</link><description>Turning paper drawings into CAD files.</description><language>en</language>\n${items}\n</channel></rss>\n`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};
