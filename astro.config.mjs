// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';
import rehypeHeadingMath from './src/lib/rehype-heading-math.mjs';

export default defineConfig({
  site: 'https://woongjoonchoi.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [mdx(), react()],
  markdown: {
    // Math is rendered at build time; a formula KaTeX cannot parse is shown in red instead of failing the build.
    processor: unified({
      // CommonMark does not close **bold** right before Hangul after punctuation, e.g. **(LLM)**의; kramdown did.
      remarkPlugins: [remarkCjkFriendly, remarkMath],
      rehypePlugins: [[rehypeKatex, { throwOnError: false, strict: 'ignore' }], rehypeHeadingMath],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: false,
    },
  },
});
