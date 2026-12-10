/**
 * Home page content. The introduction names the idea; the research map carries the specific
 * workloads and layers, so the two never list the same things.
 *
 * Scope: long-term interests and the current focus only. No unpublished methods, numbers or
 * concrete research ideas.
 */

import type { Text } from '../i18n';

export const intro = {
  kicker: 'Algorithm–System Co-design',
  /**
   * [before, workload phrase, middle, system phrase, after]. The two phrases point at the map's
   * two axes; the first word of each is emphasised.
   */
  statement: {
    en: ['Designing ', 'what we compute', ' and ', 'how it runs', ' — together.'],
    ko: ['', '무엇을 계산할지', '와 ', '어떻게 실행할지', '를 함께 설계합니다.'],
  },
  lead: {
    en: 'I study how to treat the mathematical structure of a computation and the environment it runs in as one design problem, instead of optimizing each on its own.',
    ko: '계산의 수학적 구조와 그 계산이 실행되는 환경을 따로 최적화하지 않고, 하나의 설계 문제로 다루는 방법을 공부합니다.',
  } as Text,
  focus: 'Efficient Machine Learning',
};

export type Workload = { id: string; label: string[]; title: string; note: Text };
export type Layer = { id: string; title: string; note: Text };

/** What gets computed: the map's angular axis. Order is not a ranking. */
export const workloads: Workload[] = [
  {
    id: 'physics',
    label: ['Physics &', 'Simulation'],
    title: 'Physics & Simulation',
    note: {
      en: 'Large state advanced step by step; locality and parallelism decide how far a simulation can go.',
      ko: '큰 상태를 시간 단계마다 갱신하는 계산. 데이터 지역성과 병렬성이 다룰 수 있는 규모를 정합니다.',
    },
  },
  {
    id: 'graphics',
    label: ['Graphics'],
    title: 'Graphics',
    note: {
      en: 'Regular parallel work over irregular scene data, finished within a fixed time budget per frame.',
      ko: '불규칙한 장면 데이터 위의 대량 병렬 작업을 프레임마다 정해진 시간 안에 끝내야 합니다.',
    },
  },
  {
    id: 'probabilistic',
    label: ['Probabilistic', 'Computing'],
    title: 'Probabilistic Computing',
    note: {
      en: 'Sampling and inference, where randomness and dependencies between variables decide how work can be split.',
      ko: 'Sampling과 inference. 무작위성과 변수 사이의 의존 관계가 작업을 나누는 방식을 정합니다.',
    },
  },
  {
    id: 'dl',
    label: ['Deep', 'Learning'],
    title: 'Deep Learning',
    note: {
      en: 'Dense tensor programs whose speed is often set by memory traffic rather than arithmetic.',
      ko: 'Dense tensor 연산이 중심이고, 속도가 연산량보다 memory traffic에 좌우되는 경우가 많습니다.',
    },
  },
];

/** How it runs: the map's radial axis, from the algorithm outwards to many machines. */
export const layers: Layer[] = [
  { id: 'algorithms', title: 'Algorithms', note: { en: 'Choose a formulation that exposes reuse and parallelism.', ko: '재사용과 병렬성이 드러나는 formulation을 고릅니다.' } },
  { id: 'compilers', title: 'Compilers', note: { en: 'Turn that formulation into code shaped for the memory hierarchy.', ko: '그 formulation을 memory hierarchy에 맞는 코드로 바꿉니다.' } },
  { id: 'runtimes', title: 'Runtimes', note: { en: 'Schedule work and data movement while the program runs.', ko: '실행 중에 작업과 데이터 이동을 scheduling합니다.' } },
  { id: 'os', title: 'Operating Systems', note: { en: 'Share devices, memory and time between programs.', ko: '여러 프로그램이 장치, 메모리, 시간을 나눠 쓰게 합니다.' } },
  { id: 'distributed', title: 'Distributed Systems', note: { en: 'Split work across machines and keep communication off the critical path.', ko: '작업을 여러 머신에 나누고, 통신이 critical path를 막지 않게 합니다.' } },
];

/** Where existing posts sit on the map. Shown as small marks when an area is selected. */
export const placements = [
  { slug: 'fused', workload: 'dl', layer: 'algorithms' },
  { slug: 'tiling', workload: 'dl', layer: 'compilers' },
  { slug: 'cuda-async', workload: 'dl', layer: 'runtimes' },
  { slug: 'profiling-rt-detr', workload: 'dl', layer: 'runtimes' },
  { slug: 'single-and-multiprocessing', workload: 'dl', layer: 'os' },
];

/** Hand-picked posts for the home page, by slug. Title, description and metadata come from the post. */
export const selected = ['fused', 'tiling', 'cuda-async'];
