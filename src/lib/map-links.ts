import { slugifyTopic } from '../site.config';
import type { Post } from './writing';

/** Research-map items and the writing topic each one points to. */
const ITEM_TOPICS: Record<string, string> = {
  'Deep Learning': 'Deep Learning',
  'Operating Systems': 'Operating Systems',
  'Distributed Systems': 'Distributed Systems',
  Compilers: 'Compilers',
  Runtimes: 'Runtimes',
  Graphics: 'Graphics',
  'Physics & Simulation': 'Physics & Simulation',
  'Probabilistic Computing': 'Probabilistic Computing',
};

/** Links only for items that have published posts, so the map never points at an empty list. */
export function mapLinks(posts: Post[]) {
  const topics = new Set(posts.flatMap((p) => p.data.topics));
  return Object.fromEntries(
    Object.entries(ITEM_TOPICS)
      .filter(([, topic]) => topics.has(topic))
      .map(([item, topic]) => [item, `/writing/?topic=${slugifyTopic(topic)}`]),
  );
}
