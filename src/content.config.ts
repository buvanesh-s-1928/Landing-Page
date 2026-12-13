/** Blog articles: one Markdown file each in src/case-studies/. See case-studies/BRIEF.md. */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/case-studies' }),
  schema: z.object({
    /** the question, in the words a buyer would type into an AI chat */
    title: z.string(),
    /** the answer in one or two sentences */
    description: z.string(),
    date: z.coerce.date(),
    /** set when the text changes; shown to readers and search engines */
    updated: z.coerce.date().optional(),
    category: z.enum(['How-to', 'Buying guide', 'Fix', 'Engineering note']).default('How-to'),
    /** reading order among studies of the same date */
    order: z.number().default(99),
    /** drafts are never built into the live site; set to false only after a person has checked it */
    draft: z.boolean().default(true),
  }),
});

export const collections = { caseStudies };
