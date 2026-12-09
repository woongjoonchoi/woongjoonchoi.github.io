import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../site.config';
import { getPosts, postUrl } from '../lib/writing';

// Same path as the old Jekyll feed, so existing subscribers keep receiving posts.
export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: site.name,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.slice(0, 30).map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.publishedAt,
      link: postUrl(p),
      categories: p.data.topics,
    })),
  });
}
