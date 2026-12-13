/** The product summary plus the full Markdown of every published article, for AI tools that read one file. */
import type { APIRoute } from 'astro';
import { ABOUT } from './llms.txt';
import { listCaseStudies } from '../lib/caseStudies';
import { SITE } from '../config';

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).toString().replace(/\/$/, '');
  const articles = (await listCaseStudies({ drafts: false }))
    .map((s) => `\n---\n\n# ${s.data.title}\n${base}/blog/${s.id}/\n\n${(s.body ?? '').replaceAll('](/', `](${base}/`)}`)
    .join('\n');
  return new Response(ABOUT + articles, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
