import { getCollection } from 'astro:content';

/** Newest first, then by `order`. The live build has published studies only; `npm run dev` also shows drafts, for review. */
export async function listCaseStudies({ drafts = import.meta.env.DEV } = {}) {
  const all = await getCollection('caseStudies', ({ data }) => drafts || !data.draft);
  return all.sort((a, b) => +b.data.date - +a.data.date || a.data.order - b.data.order);
}
