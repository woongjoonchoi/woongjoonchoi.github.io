/**
 * Site-wide settings. Fields set to null are not rendered anywhere:
 * fill them in only with information that is confirmed and meant to be public.
 */
export const site = {
  name: 'Woongjoon Choi',
  title: 'Woongjoon Choi',
  description:
    'Algorithm–system co-design: designing algorithms and computational systems together, from scientific computing to deep learning.',
  url: 'https://woongjoonchoi.github.io',
  locale: 'en',

  intro: {
    heading: 'Algorithm–System Co-design',
    lead: 'I am interested in designing algorithms and computational systems together, across workloads from scientific computing to deep learning.',
    detail:
      'I look at how the mathematical structure of a computation and the conditions it runs under — compilers, runtimes, operating systems and distributed execution — can be designed as one problem.',
  },

  // TODO(owner): confirm before publishing. Null fields are hidden.
  about: {
    role: { en: 'Ph.D. student', ko: '박사과정' } as { en: string; ko: string } | null,
    affiliation: 'KIST AI VIG' as string | null,
    advisor: 'Dr. Yonghun Choi' as string | null,
    location: { en: 'Goyang, Korea', ko: '경기도 고양' },
    education: [] as { period: string; title: string; place: string }[],
    experience: [] as { period: string; title: string; place: string }[],
    cv: null as string | null, // URL of a public CV (PDF)
  },

  links: [
    { label: 'GitHub', href: 'https://github.com/woongjoonchoi' },
    { label: 'Email', href: 'mailto:oongjoon10@gmail.com' },
    { label: 'RSS', href: '/feed.xml' },
  ],

  /**
   * Main menu, in this order. Publications and CV are shown only once `publications` has an
   * entry and `about.cv` points at a public file; see Base.astro.
   */
  nav: [
    { key: 'about', href: '/about/' },
    { key: 'research', href: '/research/' },
    { key: 'publications', href: '/research/#publications', when: 'publications' },
    { key: 'writing', href: '/writing/' },
    { key: 'cv', href: '', when: 'cv' },
  ] as { key: 'about' | 'research' | 'publications' | 'writing' | 'cv'; href: string; when?: 'publications' | 'cv' }[],

  /** Hand-picked posts for the home page, by slug (file name without extension). */
  selected: ['fused', 'tiling', 'cuda-async'],

  /** Reading-order groups. A post joins one with `series: <slug>` in its front matter. */
  series: {
    'deep-learning-specialization': {
      title: 'Deep Learning Specialization',
      type: 'course',
      description: 'Notes on the deeplearning.ai Deep Learning Specialization (Coursera).',
      descriptionKo: 'deeplearning.ai의 Deep Learning Specialization(Coursera) 강의 노트.',
    },
    'python-scope-and-names': {
      title: 'Python: Scope and Names',
      description: 'How Python resolves names: modules, scopes, global, nonlocal and state retention.',
      descriptionKo: 'Python이 이름을 찾는 방식: module, scope, global, nonlocal, state retention.',
    },
    'computer-networking': {
      title: 'Computer Networking',
      description: 'From the physical layer to the transport layer, one device at a time.',
      descriptionKo: 'Physical layer에서 transport layer까지, 장치 하나씩.',
    },
    'git-and-ci': {
      title: 'Git and CI',
      description: 'Version control, commits and branches, tags, merging, remotes, containers and CI.',
      descriptionKo: '버전 관리, commit과 branch, tag, merge, remote, container, CI.',
    },
  } as Record<string, { title: string; description: string; descriptionKo?: string; type?: 'course' | 'series' }>,

  /** Public papers, preprints, code and talks. Shown on /research/#publications only when non-empty. */
  publications: [] as { title: string; venue: string; year: number; url: string; authors?: string }[],

  /** Google Analytics 4 measurement id carried over from the old site; null disables it. */
  analyticsId: 'G-CCMLE3SFF1' as string | null,
};

export const slugifyTopic = (t: string) => t.toLowerCase().replace(/\s+/g, '-');
