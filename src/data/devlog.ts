import { getCollection, type CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'devlog'>;
export interface Post {
  slug: string;
  /** The English address of the post. */
  path: string;
  date: Date;
  en: Entry;
  ro: Entry;
}

const entries = new Map((await getCollection('devlog')).map((entry) => [entry.id, entry]));
const slugs = new Set([...entries.keys()].map((id) => id.split('/')[0]!));

/** The published posts, newest first. A post without both languages, or with two different dates, stops the build. */
export const posts: Post[] = [...slugs]
  .map((slug) => {
    const en = entries.get(`${slug}/en`);
    const ro = entries.get(`${slug}/ro`);
    if (!en || !ro) throw new Error(`The devlog post "${slug}" has no ${en ? 'ro' : 'en'}.md`);
    if (+en.data.date !== +ro.data.date) throw new Error(`The devlog post "${slug}" has a different date in each language`);
    return { slug, path: `/devlog/${slug}/`, date: en.data.date, en, ro };
  })
  .filter(({ en, ro }) => !en.data.draft && !ro.data.draft)
  .sort((a, b) => +b.date - +a.date || a.slug.localeCompare(b.slug));
