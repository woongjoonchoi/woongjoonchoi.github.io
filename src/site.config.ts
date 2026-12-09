/**
 * Site-wide settings. Fields set to null are not rendered anywhere:
 * fill them in only with information that is confirmed and meant to be public.
 */
export const site = {
  name: 'Woongjoon Choi',
  title: 'Woongjoon Choi',
  description:
    'Algorithm–system co-design: designing algorithms and computational systems together, from physics simulation to deep learning.',
  url: 'https://woongjoonchoi.github.io',
  locale: 'en',

  intro: {
    heading: 'Algorithm–System Co-design',
    lead: 'I am interested in designing algorithms and computational systems together, across workloads from physics simulation to deep learning.',
    detail:
      'I look at how the mathematical structure of a computation and the conditions it runs under — compilers, runtimes, operating systems and distributed execution — can be designed as one problem.',
  },

  // TODO(owner): confirm before publishing. Null fields are hidden.
  about: {
    affiliation: null as string | null, // e.g. 'M.S. student, ... University'
    location: 'Goyang, Korea',
    education: [] as { period: string; title: string; place: string }[],
    experience: [] as { period: string; title: string; place: string }[],
    cv: null as string | null, // URL of a public CV (PDF)
  },

  links: [
    { label: 'GitHub', href: 'https://github.com/woongjoonchoi' },
    { label: 'Email', href: 'mailto:oongjoon10@gmail.com' },
    { label: 'RSS', href: '/feed.xml' },
  ],

  nav: [
    { label: 'Research', href: '/research/' },
    { label: 'Writing', href: '/writing/' },
    { label: 'About', href: '/about/' },
  ],

  /** Hand-picked posts for the home page, by slug (file name without extension). */
  selected: ['fused', 'tiling', 'cuda-async'],

  /** Reading-order groups. A post joins one with `series: <slug>` in its front matter. */
  series: {
    'deep-learning-specialization': {
      title: 'Deep Learning Specialization',
      description: 'Notes on the deeplearning.ai Deep Learning Specialization (Coursera).',
    },
    'python-scope-and-names': {
      title: 'Python: Scope and Names',
      description: 'How Python resolves names: modules, scopes, global, nonlocal and state retention.',
    },
    'computer-networking': {
      title: 'Computer Networking',
      description: 'From the physical layer to the transport layer, one device at a time.',
    },
    'git-and-ci': {
      title: 'Git and CI',
      description: 'Version control, commits and branches, tags, merging, remotes, containers and CI.',
    },
  } as Record<string, { title: string; description: string }>,

  /** Public papers, preprints, code and talks. Shown on /research/#publications only when non-empty. */
  publications: [] as { title: string; venue: string; year: number; url: string; authors?: string }[],

  /** Google Analytics 4 measurement id carried over from the old site; null disables it. */
  analyticsId: 'G-CCMLE3SFF1' as string | null,
};

export const slugifyTopic = (t: string) => t.toLowerCase().replace(/\s+/g, '-');
