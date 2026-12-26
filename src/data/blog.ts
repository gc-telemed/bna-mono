import { getCollection } from 'astro:content';
import manifest from './blog.json';

/**
 * The posts on /blog. blog.json lists which posts of risav.dev appear here and gives each its
 * summary; the text, cover, title and date come from risav.dev through scripts/sync-blog.mjs.
 */
export const BLOG = { source: manifest.source, author: manifest.author };

export interface ListedPost {
  slug: string;
  summary: string;
  /** Set only for a post that is not in English. */
  lang?: string;
}

const listed: ListedPost[] = manifest.posts;

/** Every listed post with its text, newest first. */
export async function getPosts() {
  const entries = new Map((await getCollection('blog')).map((entry) => [entry.id, entry]));
  return listed
    .map((post) => {
      const entry = entries.get(post.slug);
      if (!entry) throw new Error(`Run "npm run blog:sync": ${post.slug} has not been copied`);
      return { ...post, entry };
    })
    .sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}

/** Dates are shown in Nepal's time, where the posts are written. */
export const showDate = (date: Date) =>
  date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kathmandu',
  });
