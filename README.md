# portfolio

Personal website for Zachary Linkletter — https://linkletter.dev

Static [Astro](https://astro.build) site: `/`, `/resume`, `/projects`, `/404`.
Data is fetched at build time; there is no client-side framework and no
analytics.

## Requirements

Node.js **24 or newer** (`.nvmrc` pins 24, `package.json` declares
`engines.node >= 24`).

## Commands

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | dev server with hot reload            |
| `npm run build`   | static build to `dist/`               |
| `npm run check`   | Astro + TypeScript checks             |
| `npm run preview` | serve the built `dist/` locally       |

## Environment

Variables are read at **build time** only.

| Variable       | Effect when unset / on failure                                  |
| -------------- | ---------------------------------------------------------------- |
| `GITHUB_TOKEN` | `/projects` renders an empty list, with a warning               |
| `RESUME_URL`   | defaults to `https://resume.linkletter.dev/resume.json`         |

`GITHUB_TOKEN` needs just enough scope to read the owner's public profile
(`read:user`). It must never be prefixed with `PUBLIC_`, which would ship it
to the browser.

Resume data: in CI (`process.env.CI`), a failed fetch or invalid shape fails
the build. Locally, the last good copy in `.cache/resume.json` (git-ignored)
is used, so offline dev works.

## Deploy

Pushing to `master` runs `.github/workflows/build.yml`: build, then
`aws s3 sync dist/ s3://linkletter.dev`. Cloudflare serves the S3 website
endpoint, so hashed assets are cached for a year while HTML, sitemap,
robots.txt, manifest and service worker always revalidate.

Resume updates are manual: run the workflow with **Run workflow**
(`workflow_dispatch`) after changing the resume repo.

Pull requests into `master` build and sync `dist/` to
`s3://stg.linkletter.dev`. Fork PRs build but skip the sync, since secrets are
not available to them.

CI secrets: `GH_API_TOKEN` (mapped to the `GITHUB_TOKEN` env var, because
GitHub forbids secret names starting with `GITHUB_`), `AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY`.

## Layout

```
astro.config.mjs
public/                 robots.txt, manifest.webmanifest, portfolio-icon.png, sw.js
src/
  layouts/BaseLayout.astro    <head>, stylesheets, skip link, Navbar, <main>, Footer
  pages/                      index.astro, resume.astro, projects.astro, 404.astro
  components/                 Navbar, Footer, Repository, SEO
  data/                       site.ts (metadata + summary), socialMedia.json
  lib/github.ts               build-time GraphQL fetch and repo filtering
  lib/resume.ts               build-time resume fetch with validation and cache
  styles/                     global.css (tokens, reset, utilities), fonts.css
  assets/                     fonts/ (Atkinson Hyperlegible Next, Source Code Pro),
                              img/profile.webp
```

## AI Disclosure

This project was developed with the assistance of AI coding agents. All code,
content, and design decisions were reviewed by me.
