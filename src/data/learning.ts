/**
 * Learning Notes hierarchy: discipline → course or series → individual notes.
 * A note belongs to the discipline of its series; a note outside any series belongs to the
 * discipline that lists its first topic, and is grouped under that topic.
 */
import { site } from '../site.config';
import type { Post } from '../lib/writing';

export type Discipline = { id: string; title: string; ko: string; topics: string[]; series: string[] };

export const disciplines: Discipline[] = [
  { id: 'machine-learning', title: 'Machine Learning', ko: '머신러닝', topics: ['Deep Learning', 'Machine Learning'], series: ['deep-learning-specialization'] },
  { id: 'computer-systems', title: 'Computer Systems', ko: '컴퓨터 시스템', topics: ['GPU Programming', 'Operating Systems'], series: [] },
  { id: 'computer-networking', title: 'Computer Networking', ko: '컴퓨터 네트워크', topics: ['Networking'], series: ['computer-networking'] },
  { id: 'mathematics', title: 'Mathematics', ko: '수학', topics: ['Mathematics'], series: [] },
  { id: 'algorithms', title: 'Algorithms', ko: '알고리즘', topics: ['Algorithms'], series: [] },
  { id: 'programming', title: 'Programming & Tools', ko: '프로그래밍·도구', topics: ['Python', 'Software Engineering'], series: ['python-scope-and-names', 'git-and-ci'] },
  { id: 'data', title: 'Data Engineering', ko: '데이터 엔지니어링', topics: ['Data'], series: [] },
];

export type Group = {
  kind: 'course' | 'series' | 'topic';
  id: string;
  title: string;
  description?: string;
  descriptionKo?: string;
  href?: string;
  posts: Post[];
};

/** Builds the tree from learning-note posts (newest first in, oldest first inside series). */
export function learningTree(posts: Post[]) {
  const notes = posts.filter((p) => p.data.area === 'learning-notes');
  const placed = new Set<string>();
  const tree = disciplines.map((d) => {
    const groups: Group[] = [];
    for (const s of d.series) {
      const info = site.series[s];
      const ps = notes.filter((p) => p.data.series === s).reverse();
      ps.forEach((p) => placed.add(p.id));
      if (ps.length) groups.push({ kind: info.type ?? 'series', id: s, title: info.title, description: info.description, descriptionKo: info.descriptionKo, href: `/series/${s}/`, posts: ps });
    }
    for (const t of d.topics) {
      const ps = notes.filter((p) => !placed.has(p.id) && p.data.topics[0] === t);
      ps.forEach((p) => placed.add(p.id));
      if (ps.length) groups.push({ kind: 'topic', id: t, title: t, posts: ps });
    }
    return { ...d, groups, count: groups.reduce((n, g) => n + g.posts.length, 0) };
  });
  const rest = notes.filter((p) => !placed.has(p.id));
  return { tree: tree.filter((d) => d.count > 0), rest };
}
