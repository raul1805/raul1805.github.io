import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** One folder per post, with `en.md` and `ro.md`. A post with `draft: true` in either file isn't published. */
const devlog = defineCollection({
  // DEVLOG is set only by the tests, to build with made-up posts.
  loader: glob({ base: process.env.DEVLOG ?? 'src/content/devlog', pattern: '*/{en,ro}.md' }),
  schema: z.strictObject({ title: z.string().min(1), date: z.date(), draft: z.boolean().default(false) }),
});

export const collections = { devlog };
