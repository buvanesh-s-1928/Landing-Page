/** Case studies: one Markdown file each in src/case-studies/. See case-studies/BRIEF.md. */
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
    /** drafts are never built into the live site; set to false only after a person has checked it */
    draft: z.boolean().default(true),
  }),
});

export const collections = { caseStudies };
