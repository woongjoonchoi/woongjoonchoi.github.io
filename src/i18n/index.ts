/**
 * Languages. English lives at /, Korean at /ko/, for every page, posts included. A post that has
 * no translation yet (see src/content/translations) is shown in its original language in both.
 */
export type Lang = 'en' | 'ko';
export type Text = { en: string; ko: string };

export const pick = <T>(v: { en: T; ko: T }, lang: Lang): T => v[lang];

/** Path of a page in the given language: '/research/' → '/ko/research/'. */
export const localize = (lang: Lang, path: string) => (lang === 'en' ? path : `/ko${path}`);

/** The same page in the other language. */
export const counterpart = (path: string) =>
  path === '/ko/' || path === '/ko' ? '/' : path.startsWith('/ko/') ? path.slice(3) : `/ko${path}`;

export function formatDate(d: Date, lang: Lang, style: 'long' | 'short' = 'long') {
  return d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const en = {
  nav: { about: 'About', research: 'Research', publications: 'Publications', writing: 'Writing', cv: 'CV' },
  skip: 'Skip to content',
  theme: 'Dark theme',
  themeTitle: 'Switch light / dark',
  language: 'Language',
  footerTag: 'Algorithms and systems',

  home: {
    focusLabel: 'Current focus',
    research: 'Research direction',
    writing: 'Explore writing',
    axisHint: 'Highlights this axis on the research map',
    knowledge: 'Writing & Knowledge',
    knowledgeSub: 'Learn, connect, and think in writing.',
    byDiscipline: 'Learning Notes by discipline',
    selected: 'Selected Writing',
    allPosts: (n: number) => `All ${n} posts`,
    contact: 'Contact',
    notes: (n: number, d: number) => `${n} notes · ${d} disciplines`,
    posts: (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`,
    nothingYet: 'Nothing yet',
  },

  map: {
    title:
      'Research map. Around the circle, five workloads; from the centre outwards, six layers ordered from algorithms to hardware; at the centre, algorithm–system co-design.',
    kicker: 'Research map',
    note: 'Around the circle, <em>what we compute</em>; from the centre outwards, <em>how it runs</em>, each ring a step closer to the hardware. The map shows how long-term interests connect. It does not measure skill or progress.',
    centre: 'Centre',
    what: 'What we compute',
    how: 'How it runs',
    core: 'Deciding what to compute and how to run it together, each with the other in view.',
    emptyW: 'No published notes in this area yet.',
    emptyL: 'No published notes from this perspective yet.',
    pause: 'Pause motion',
    play: 'Play motion',
    layers: 'How it runs',
    abstract: 'Abstract',
    toHardware: 'Closer to hardware',
  },

  writing: {
    title: 'Writing',
    description: 'Learning notes, research maps, paper notes and essays on machine learning, GPU programming, systems and mathematics.',
    intro: 'Notes and essays from learning, connecting and thinking in writing. Every post is available in English and Korean.',
    allAreas: 'All areas',
    allTopics: 'All topics',
    allLanguages: 'All languages',
    count: (n: number) => `${n} posts`,
    countOf: (s: number, n: number) => `${s} of ${n} posts`,
    series: 'Series',
    seriesPosts: (n: number) => `${n} posts`,
  },
  language_: { ko: 'Korean', en: 'English' },

  area: {
    count: (n: number) => (n > 0 ? `${n} ${n === 1 ? 'post' : 'posts'}` : 'No posts yet'),
    switch: 'Writing areas',
    emptyTail: 'Posts will collect here once they exist. For now, the study notes are in',
  },

  learning: {
    description: 'Study notes arranged by discipline, then by course or series, then by topic.',
    disciplines: 'Disciplines',
    expand: 'Expand all',
    collapse: 'Collapse all',
    badge: { course: 'Course', series: 'Series', topic: 'Topic' },
    readingOrder: 'Reading order',
    other: 'Other',
  },

  about: {
    contact: 'Contact',
    cv: 'Download (PDF)',
  },

  post: {
    published: 'Published',
    updated: 'Updated',
    series: 'Series',
    source: 'Source',
    position: (i: number, n: number) => `${i} of ${n}`,
    translated: 'Translated from the Korean original with AI assistance.',
    readOriginal: 'Read the original',
    untranslated: 'This post is available only in Korean for now.',
    contents: 'Contents',
    previous: 'Previous',
    next: 'Next',
    more: (topic: string) => `More on ${topic}`,
    all: 'All writing',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Failed',
  },
};

type Dict = typeof en;

const ko: Dict = {
  nav: { about: '소개', research: '연구', publications: '논문', writing: '글', cv: 'CV' },
  skip: '본문으로 건너뛰기',
  theme: '다크 테마',
  themeTitle: '라이트 / 다크 전환',
  language: '언어',
  footerTag: '알고리즘과 시스템',

  home: {
    focusLabel: '현재 집중 분야',
    research: '연구 방향',
    writing: '글 둘러보기',
    axisHint: '연구 지도에서 이 축을 강조합니다',
    knowledge: '글과 지식',
    knowledgeSub: '배우고, 연결하고, 글로 생각합니다.',
    byDiscipline: '학문별 Learning Notes',
    selected: '대표 글',
    allPosts: (n: number) => `전체 글 ${n}편`,
    contact: '연락처',
    notes: (n: number, d: number) => `노트 ${n}편 · 학문 ${d}개`,
    posts: (n: number) => `${n}편`,
    nothingYet: '준비 중',
  },

  map: {
    title: '연구 지도. 둘레를 따라 다섯 가지 계산 대상, 중심에서 바깥으로 알고리즘부터 하드웨어까지 여섯 계층, 가운데에 Algorithm–System Co-design.',
    kicker: '연구 지도',
    note: '둘레를 따라 <em>계산 대상</em>, 중심에서 바깥으로 <em>설계 관점</em>이 놓이고, 바깥 고리일수록 하드웨어에 가깝습니다. 장기 관심사 사이의 연결을 그린 지도이며, 숙련도나 진행 정도를 나타내지 않습니다.',
    centre: '중심',
    what: '계산 대상',
    how: '설계 관점',
    core: '무엇을 계산할지와 그것을 어떻게 실행할지를 따로 정하지 않고, 서로를 고려해 함께 설계한다는 관점입니다.',
    emptyW: '아직 이 영역의 공개 글은 없습니다.',
    emptyL: '아직 이 관점의 공개 글은 없습니다.',
    pause: '움직임 멈춤',
    play: '움직임 재생',
    layers: '설계 관점',
    abstract: '추상적',
    toHardware: '하드웨어에 가까움',
  },

  writing: {
    title: '글',
    description: '머신러닝, GPU 프로그래밍, 시스템, 수학에 관한 학습 노트와 연구 지도, 논문 노트, 에세이.',
    intro: '배우고, 연결하고, 글로 생각한 기록입니다. 모든 글을 한국어와 영어로 읽을 수 있습니다.',
    allAreas: '전체 영역',
    allTopics: '전체 주제',
    allLanguages: '전체 언어',
    count: (n: number) => `${n}편`,
    countOf: (s: number, n: number) => `${n}편 중 ${s}편`,
    series: '시리즈',
    seriesPosts: (n: number) => `${n}편`,
  },
  language_: { ko: '한국어', en: '영어' },

  area: {
    count: (n: number) => (n > 0 ? `${n}편` : '아직 글이 없습니다'),
    switch: '글 영역',
    emptyTail: '글이 생기면 이곳에 모입니다. 지금은 공부 노트를 여기에서 볼 수 있습니다:',
  },

  learning: {
    description: '학문, 강의·시리즈, 주제 순서로 정리한 공부 노트.',
    disciplines: '학문',
    expand: '모두 펼치기',
    collapse: '모두 접기',
    badge: { course: '강의', series: '시리즈', topic: '주제' },
    readingOrder: '읽는 순서',
    other: '기타',
  },

  about: {
    contact: '연락처',
    cv: '내려받기 (PDF)',
  },

  post: {
    published: '게시',
    updated: '수정',
    series: '시리즈',
    source: '출처',
    position: (i: number, n: number) => `${n}편 중 ${i}번째`,
    translated: '영어 원문을 AI의 도움을 받아 한국어로 옮긴 글입니다.',
    readOriginal: '원문 보기',
    untranslated: '이 글은 아직 영어로만 있습니다.',
    contents: '목차',
    previous: '이전 글',
    next: '다음 글',
    more: (topic: string) => `${topic} 글 더 보기`,
    all: '전체 글',
    copy: '복사',
    copied: '복사됨',
    copyFailed: '실패',
  },
};

export const ui: Record<Lang, Dict> = { en, ko };
