# woongjoonai

Source for [woongjoonchoi.github.io](https://woongjoonchoi.github.io), a personal blog built with
[Jekyll](https://jekyllrb.com/) and a customized copy of the
[Minimal Mistakes](https://github.com/mmistakes/minimal-mistakes) theme (4.24.0, MIT — see `LICENSE`).

## Layout

| Path | Contents |
|---|---|
| `_posts/` | Published posts (`YYYY-MM-DD-title.md`) |
| `_drafts/` | Unpublished drafts |
| `_pages/` | About, category and tag archive pages |
| `assets/images/` | Post images |
| `_layouts/`, `_includes/`, `_sass/` | Theme files (locally modified) |

## Local preview

Requires the Ruby version in `.ruby-version`.

```sh
bundle install
bundle exec jekyll serve --drafts
```

## Deployment

Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/jekyll.yml`.
Pull requests against `main` run the build only.
