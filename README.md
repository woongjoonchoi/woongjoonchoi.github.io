# woongjoonchoi.github.io

Personal research homepage and writing of Woongjoon Choi: [woongjoonchoi.github.io](https://woongjoonchoi.github.io).
Built with [Astro](https://astro.build), Markdown/MDX and KaTeX, deployed to GitHub Pages.

## Write a post

Add `src/content/writing/<slug>.md` (or `.mdx` to use components). The slug becomes the URL `/writing/<slug>/`,
and lists, topics, series, the feed and the sitemap update on their own.

```yaml
---
title: 처리량이 높아져도 응답은 느려질 수 있는 이유
description: One line shown in lists and search results.
publishedAt: 2026-12-09
updatedAt: 2026-12-20        # optional
kind: blog                   # notes | blog
topics: [Operating Systems]
series: computer-networking  # optional, defined in src/site.config.ts
language: ko                 # ko | en
draft: false
source: "Course or book"     # optional, for lecture notes
---
```

Math: `$inline$` and `$$` on their own lines for display. Code blocks are highlighted at build time.

`draft: true` keeps a post out of the build only. This repository is public: material that is not ready to be
public (unpublished research, internal logs, AI transcripts) does not belong here at all.

## Site settings

`src/site.config.ts`: name, introduction, about/CV fields, links, selected posts on the home page, series and
publications. Fields left `null` or empty are not shown.

## Develop

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
python3 -I scripts/check_dist.py dist scripts/legacy-urls.txt   # links, math, old URLs
```

Node version: `.nvmrc`.

## Deploy

Pushing to `main` builds, checks and deploys via `.github/workflows/deploy.yml`. Pull requests run the build and
checks without deploying. In the repository settings, Pages → Source must be **GitHub Actions**.

## Layout

| Path | Contents |
|---|---|
| `src/content/writing/` | Posts |
| `src/pages/` | Home, Research, Writing, About, series, feed, sitemap, redirects for old URLs |
| `src/components/`, `src/layouts/`, `src/styles/` | UI |
| `public/` | Static files served as-is (images, robots.txt) |
| `scripts/` | One-time Jekyll migration and the build check |
| `docs/MIGRATION.md` | Old → new URL map |
