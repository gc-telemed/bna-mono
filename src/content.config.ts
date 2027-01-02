import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Posts copied from risav.dev by scripts/sync-blog.mjs, which writes every file in this folder. */
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      cover: image().optional(),
    }),
});

/** One white paper per project, each written so that it gets more technical further down. */
const whitepapers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/whitepapers' }),
  schema: z.object({
    title: z.string(),
    /** The project's page, as `slug` in PRODUCTS. */
    project: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
  }),
});

export const collections = { blog, whitepapers };
