import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Writing: notes and blog posts. Add a .md or .mdx file here and every list, topic and series updates. */
const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    /** Writing area, defined in src/data/areas.ts. Most posts are learning notes. */
    area: z.enum(['learning-notes', 'research-maps', 'paper-notes', 'ideas-essays']).default('learning-notes'),
    topics: z.array(z.string()).default([]),
    /** Series slug, defined in src/site.config.ts. */
    series: z.string().optional(),
    language: z.enum(['ko', 'en']).default('ko'),
    /** Keeps a post out of the build. It does not make the source private: the repository is public. */
    draft: z.boolean().default(false),
    /** URL of the post on the old Jekyll site; a redirect page is generated there. */
    legacyUrl: z.string().optional(),
    /** Source of lecture notes, e.g. a course or book. */
    source: z.string().optional(),
  }),
});

export const collections = { writing };
