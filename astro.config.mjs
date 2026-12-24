// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';
import rehypeHeadingMath from './src/lib/rehype-heading-math.mjs';
import remarkFigures from './src/lib/remark-figures.mjs';

export default defineConfig({
  site: 'https://woongjoonchoi.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [mdx(), react()],
  markdown: {
    // Math is rendered at build time; a formula KaTeX cannot parse is shown in red instead of failing the build.
    processor: unified({
      // CommonMark does not close **bold** right before Hangul after punctuation, e.g. **(LLM)**의; kramdown did.
      // remarkFigures: algorithm boxes and animated figures (syntax in that file).
      remarkPlugins: [remarkCjkFriendly, remarkMath, remarkFigures],
      rehypePlugins: [[rehypeKatex, { throwOnError: false, strict: 'ignore' }], rehypeHeadingMath],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: false,
    },
  },
});
