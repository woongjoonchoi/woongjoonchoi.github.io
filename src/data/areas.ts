/** The four entry areas of Writing. A post joins one with `area: <id>` in its front matter. */
import type { Text } from '../i18n';

export type AreaId = 'learning-notes' | 'research-maps' | 'paper-notes' | 'ideas-essays';

export const areas: { id: AreaId; title: string; description: Text; empty: Text }[] = [
  {
    id: 'learning-notes',
    title: 'Learning Notes',
    description: {
      en: 'Study notes arranged by discipline, course and topic: definitions, derivations, examples and counterexamples.',
      ko: '학문, 강의·교재, 주제 순서로 정리한 공부 노트. 정의와 유도, 예제와 반례.',
    },
    empty: { en: '', ko: '' },
  },
  {
    id: 'research-maps',
    title: 'Research Maps',
    description: {
      en: 'One problem, with the principles and connections around it, laid out on a single page.',
      ko: '하나의 문제를 둘러싼 원리와 연결을 한 장으로 정리한 지도.',
    },
    empty: { en: 'No research maps are published yet.', ko: '아직 공개한 Research Map이 없습니다.' },
  },
  {
    id: 'paper-notes',
    title: 'Paper Notes',
    description: {
      en: 'Notes on papers: their assumptions, mechanisms and limits.',
      ko: '논문의 가정, 메커니즘, 한계를 읽고 남긴 노트.',
    },
    empty: { en: 'No paper notes are published yet.', ko: '아직 공개한 Paper Note가 없습니다.' },
  },
  {
    id: 'ideas-essays',
    title: 'Ideas & Essays',
    description: {
      en: 'Thoughts on learning and research, each worked out around one question.',
      ko: '공부와 연구에 대한 생각을 하나의 질문으로 풀어 쓴 글.',
    },
    empty: { en: 'No essays are published yet.', ko: '아직 공개한 글이 없습니다.' },
  },
];

export const areaUrl = (id: AreaId) => `/writing/${id}/`; // pass through localize() for /ko/
export const areaTitle = (id: AreaId) => areas.find((a) => a.id === id)!.title;
