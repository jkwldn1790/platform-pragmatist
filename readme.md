# Mostly Declarative

Mostly Declarative is [Jake Walden’s](src/content/about/-index.md) engineering blog about running Kubernetes fleets, keeping services reliable, and leading the teams that build internal platforms. Jake writes about how platform decisions affect the engineers who use them and the teams on call when something breaks.

This repository contains the articles, the site that renders them, and the configuration for serving it on Netlify or in Docker. Astro builds Markdown and MDX into static HTML. Tailwind CSS handles styling, and React powers interactive features such as search. The browser searches a generated index, so the site needs no database or search service.

## Run locally

Use Make and the Node.js version pinned in [`.nvmrc`](.nvmrc). With nvm installed, run these commands from the repository root on a fresh checkout.

```sh
nvm install
make install
make start
```

Open [localhost:4321](http://localhost:4321). The server runs in the background. Use `make stop` when you’re finished. On subsequent visits, `make start` is enough. Make automatically selects the pinned Node installation under nvm if available.

| Task | Command |
| --- | --- |
| Show the server URL and status | `make status` |
| Follow the development logs | `make logs FOLLOW=1` |
| Restart and refresh search results | `make restart` |
| Build and preview the production site at [localhost:4322](http://localhost:4322) | `make preview` |
| Stop the production preview | `make preview-stop` |
| List every command | `make help` |

## Write a post

Create a Markdown or MDX file directly in [`src/content/blog/`](src/content/blog/). The filename determines the URL. For example, `cluster-upgrades.md` becomes `/blog/cluster-upgrades`. Reserve `-index.md` for the blog listing.

```markdown
---
title: "Planning a Kubernetes fleet upgrade"
description: "How to choose the first cluster to upgrade and decide when to pause."
date: 2026-12-12
author: "Jake Walden"
categories: ["Kubernetes"]
tags: ["Fleet Management", "Upgrades"]
draft: true
---

Which cluster would you upgrade first, and why?
```

- **Add an image** by placing it in [`public/images/`](public/images/) and adding a field such as `image: "/images/cluster-upgrades.jpg"` to the frontmatter.
- **Preview a draft** by temporarily setting `draft: false` locally. Drafts are excluded from article routes, listings, and search, even in development. Restore `draft: true` before committing unfinished work.
- **Check search** with `make restart` after editing a post. The page can update while the search index still contains the previous text.
- **Publish** by setting `draft: false`, running `make verify`, and including the post and its images in the deployment. A future date alone won’t hide a post.

The [content schemas](src/content.config.ts) define the available fields. Import components explicitly in MDX and review contributions as code because MDX can execute during the build.

## Where to make changes

| Change | Source |
| --- | --- |
| Homepage introduction and topics | [Homepage content](src/content/homepage/-index.md) and [layout](src/pages/index.astro) |
| Author bio and profile links | [About page](src/content/about/-index.md) and [social profiles](src/config/social.json) |
| Site URL, metadata, pagination, and navigation | [Site settings](src/config/config.json) and [menu](src/config/menu.json) |
| Article layout, table of contents, and related posts | [PostSingle.astro](src/layouts/PostSingle.astro) |
| Colors, typography, and component styles | [Theme settings](src/config/theme.json) and [stylesheets](src/styles/) |

The dev server watches the theme settings. Edit the source files directly and let the [theme generator](scripts/themeGenerator.js) and [search index generator](scripts/jsonGenerator.js) regenerate `src/styles/generated-theme.css` and `.json/`.

## Test the site

After `make install`, run `make test-install` once to download Playwright’s Chromium headless shell. Repeat after updating Playwright. On a minimal Linux installation, use `npx playwright install --with-deps chromium --only-shell` to include system libraries.

| Command | Coverage |
| --- | --- |
| `make test` or `npm test` | Build and run the complete local suite |
| `make test-e2e` | Navigation, keyboard search, theme persistence, article controls and 404 recovery |
| `make test-accessibility` | Axe WCAG A and AA checks through 2.2 and horizontal overflow checks in both themes |
| `make test-links` | Local routes, fragments, linked assets, empty links and sharing URLs |
| `make test-links-external` | Also request external destinations and report blocked or rate-limited checks as unverified |

Each target builds the site and starts its own temporary preview on `127.0.0.1:4333`. Leave that port free. You can keep the development server running. Run `make verify test` to share one build across the security and browser checks.

[Playwright](playwright.config.ts) runs desktop and mobile Chromium against the built site. Accessibility and link tests discover every HTML page in `dist/`. The [interaction tests](tests/e2e.spec.ts) use the Fleet Management article for search, section navigation and code copying. Update those examples if you rename or remove that post. Use the trace command printed on a failed test to inspect it locally.

The local suite blocks third-party media requests. External checks validate share link parameters locally without opening sharing dialogs. Automated accessibility checks still need manual keyboard and screen reader review.

## Verify and deploy

Run `make verify` before publishing. It audits npm dependencies, checks Astro and TypeScript, builds the site into `dist/`, and [checks each page’s content security policy and the deployment headers](scripts/check-security.mjs). Commit `package-lock.json` with dependency changes.

**Netlify** uses [netlify.toml](netlify.toml) to install locked dependencies, run the build, and publish `dist/`. Before launch, configure `mostlydeclarative.com` as the primary domain to match `site.base_url` in [the site settings](src/config/config.json). The contact form action is still `#`, so it has no submission backend.

**Docker** uses a [multi-stage build](Dockerfile) to serve the same static output with [Nginx](config/nginx/nginx.conf). Run `make docker-run` to preview it at [localhost:3000](http://localhost:3000). Press Ctrl+C to stop it. The container runs as a non-root user on port 8080. Terminate TLS at the reverse proxy or hosting provider.

The [GitHub Actions workflow](.github/workflows/security.yml) runs the site checks, local browser suite and Nginx configuration test on pull requests, pushes to `main`, and a weekly schedule. Weekly and manually triggered runs also check external links. Run `make docker-scan` separately with Docker and Trivy installed to rebuild and scan the runtime image.

## Credits and license

The site started from [Astroplate](https://github.com/zeon-studio/astroplate) by Zeon Studio. See the [MIT license](LICENSE) for the code. Third-party images retain their own licensing terms.
