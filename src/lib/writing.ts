import { getCollection, type CollectionEntry } from 'astro:content';
import { localize, type Lang } from '../i18n';

export type Post = CollectionEntry<'writing'> & {
  /** Language the post was written in. `data.language` is the language it is shown in. */
  original: Lang;
  translation?: CollectionEntry<'translations'>;
};

/**
 * Published posts, newest first. With a language, title and description come from that
 * language's version where one exists; a post without a translation stays in its original.
 */
export async function getPosts(lang?: Lang): Promise<Post[]> {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  const translated = new Map((await getCollection('translations')).map((t) => [t.id, t]));
  return posts
    .map((p) => {
      const original = p.data.language;
      const translation = lang && lang !== original ? translated.get(`${lang}/${p.id}`) : undefined;
      const data = translation ? { ...p.data, ...translation.data, language: lang! } : p.data;
      return { ...p, data, original, translation };
    })
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
}

/** Address of a post in one language of the site; without one, where its original is shown. */
export const postUrl = (p: Post, lang: Lang = p.original) => localize(lang, `/writing/${p.id}/`);

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Topics with their post counts, most used first. */
export function topicCounts(posts: Post[]) {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.data.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
