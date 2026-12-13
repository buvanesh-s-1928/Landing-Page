import { getCollection, type CollectionEntry } from 'astro:content';

export type Study = CollectionEntry<'caseStudies'>;

/** Newest first, then by `order`. The live build has published studies only; `npm run dev` also shows drafts, for review. */
export async function listCaseStudies({ drafts = import.meta.env.DEV } = {}) {
  const all = await getCollection('caseStudies', ({ data }) => drafts || !data.draft);
  return all.sort((a, b) => +b.data.date - +a.data.date || a.data.order - b.data.order);
}

/** The article that leads the blog, then everything else in its usual order. */
const LEAD = 'why-a-traced-circle-comes-back-in-48-pieces';
export const featuredFirst = (all: Study[]) => [...all].sort((a, b) => Number(b.id === LEAD) - Number(a.id === LEAD));

/** Each category is shown as a drawing layer, in the site's layer colours. */
export const LAYER = { 'How-to': '--l-object', 'Buying guide': '--green', Fix: '--red', 'Engineering note': '--blue' } as const;

export const readingMinutes = (body = '') => Math.max(1, Math.round(body.trim().split(/\s+/).length / 220));
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
