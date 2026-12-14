# portfolio

Personal website for Zachary Linkletter — https://linkletter.dev

A static [Astro](https://astro.build) site: three routes (`/`,
`/repositories`, `/404`), no client-side framework, no client JS except the
GitHub star-button embed and the optional analytics snippet.

## Requirements

Node.js **24 or newer** (`.nvmrc` pins 24, `package.json` declares
`engines.node >= 24`).

## Commands

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | dev server with hot reload            |
| `npm run build`   | static build to `dist/`               |
| `npm run preview` | serve the built `dist/` locally       |

There is no test suite, linter or formatter.

## Environment

Both variables are read at **build time** only.

| Variable                   | Effect when unset                                    |
| -------------------------- | ---------------------------------------------------- |
| `GITHUB_TOKEN`             | `/repositories` renders an empty list, with a warning |
| `PUBLIC_GOOGLE_ANALYTICS`  | no analytics snippet is emitted at all                |

`GITHUB_TOKEN` needs just enough scope to read the owner's public profile
(`read:user`). It must never be prefixed with `PUBLIC_`, which would ship it
to the browser.

## Deploy

Pushing to `master` runs `.github/workflows/build.yml`: build, then
`aws s3 sync dist/ s3://linkletter.dev`. Cloudflare serves the S3 website
endpoint, so the sync sets cache headers rather than purging a CDN — hashed
assets are cached for a year, HTML/manifest/service worker always revalidate.

Pull requests into `master` also build and sync `dist/` to
`s3://stg.linkletter.dev`, with analytics disabled so PR traffic stays out of
the production property. Fork PRs build but skip the sync, since secrets are
not available to them.

CI secrets: `GH_API_TOKEN` (mapped to the `GITHUB_TOKEN` env var, because
GitHub forbids secret names starting with `GITHUB_`), `PUBLIC_GOOGLE_ANALYTICS`,
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.

## Layout

```
astro.config.mjs
public/                 manifest.webmanifest, portfolio-icon.png, sw.js
src/
  layouts/BaseLayout.astro    <head>, stylesheets, Navbar, <main>, Footer
  pages/                      index.astro, repositories.astro, 404.astro
  components/                 Navbar, Footer, About, Repository, SEO,
                              ContainerLayout, MainContent, SectionIntro
  data/                       site.js (metadata + GitHub query), socialMedia.json
  lib/github.js               build-time GraphQL fetch
  styles/                     global.css (tokens, normalize), fonts.css
  assets/                     fonts/ (Regular, Bold), img/profile.webp
```
