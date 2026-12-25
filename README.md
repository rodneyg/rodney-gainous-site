# Personal Portfolio Website

The source for [rodneygainous.com](https://rodneygainous.com), Rodney Gainous Jr.'s portfolio of AI products, research, work history, writing, and media. The homepage includes three AI Prototype Lab demos and an Ask Rodney slide that answers questions using curated responses. The Selected Projects cards lead with a large picture of each project, and the description and other links appear on hover, keyboard focus, or the Details button. Direct links open a section on a fresh visit, for example [/#podcast](https://rodneygainous.com/#podcast). The Projects search field has the accessible name “Search projects” for screen readers.

## Getting started

Install [Node.js 24](https://nodejs.org/) and npm to match GitHub Actions, then run the following commands.

```sh
git clone https://github.com/rodneyg/rodney-gainous-site.git
cd rodney-gainous-site
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Production build

Run `npm run build` to create the production bundle in `dist/`. Before bundling, the build scripts try to refresh the YouTube Shorts, Medium, Unsplash, and Pexels snapshots. If a refresh fails, they log a warning and use the existing snapshots when those files are available. If a required snapshot is missing, the build can continue, but that feed has no fallback data.

Run `npm run preview` to serve the built files locally. Vite's development and preview servers serve the front end only. YouTube and Podcast start with bundled Shorts. They ignore invalid entries from the deployed `/api/top-youtube-shorts` endpoint and keep showing the bundled videos if the request fails or returns no usable Shorts.

## GitHub Pages mirror

The [static mirror](https://rodneyg.github.io/rodney-gainous-site/) deploys from `main` through GitHub Actions. The Pages build skips the feed refresh and uses the snapshots stored in the repository. It disables live Shorts requests, Vercel Analytics, and the Work with me view and click events.

## Static pages

Plain HTML pages in `public/` are served as they are, with no React. They include the Safe privacy and support pages at `/safe/privacy` and `/safe/support`, and the text message program pages for Gainous Media and Tech Group at `/sms`, `/sms/privacy`, and `/sms/terms`.

## Stack

Vite, TypeScript, React, shadcn/ui, and Tailwind CSS.

See the [changelog](CHANGELOG.md) for the history of visitor-facing updates.

## Status

<!-- STATUS:START -->
Pull requests follow the PR standard (rules/PR_STANDARD_RULE.md in agent-queue).
<!-- STATUS:END -->

## What's new

<!-- WHATS-NEW:START -->
- 2026-12-25 feat(projects): lead Selected Projects cards with media
- 2026-12-08 fix(site): show the site's own 404 page for unknown paths
- 2026-12-08 perf(portfolio): skip the forced layout from the empty Ask Rodney chat
- 2026-12-08 fix(site): redirect www.rodneygainous.com to the apex domain
- 2026-12-08 fix(seo): add descriptions and canonical links to the static subpages
- 2026-12-07 feat(portfolio): put real pictures on the highlight cards
- 2026-12-07 feat(portfolio): add a highlight sequence under the portrait
- 2026-12-07 perf(images): shrink the hero portrait webp
- 2026-12-07 fix(site): serve the legacy favicon.ico endpoint
- 2026-12-07 fix(site): stop the favicon.ico 404 on the SAFE support page
- 2026-12-07 fix(seo): serve a sitemap.xml instead of a 404
- 2026-12-07 perf(portfolio): serve a 64px avatar in Ask Rodney
- 2026-12-07 fix(site): stop the missing favicon.ico 404 on every page
- 2026-12-06 feat(portfolio): open the homepage with a portrait
- 2026-12-06 feat(portfolio): merge duplicate Unsplash and Pexels photos
- 2026-12-06 feat(portfolio): add Pexels photos and combined view and download totals
- 2026-12-06 feat(portfolio): add direct links to homepage sections
- 2026-12-05 feat(sms): add a public text message opt-in page
- 2026-12-04 feat(sms): add text message privacy and terms pages
- 2026-12-04 ci(pr-standard): adopt the shared PR standard and README blocks
<!-- WHATS-NEW:END -->
