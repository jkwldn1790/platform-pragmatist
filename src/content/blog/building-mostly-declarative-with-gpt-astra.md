---
title: "How I Built Mostly Declarative with GPT Astra 6.3"
description: "How I used GPT Astra 6.3 to clear Trivy findings in my Nginx image, and why a passing browser test can still send readers to yesterday’s post."
date: 2026-12-23T12:00:00Z
author: "Jake Walden"
categories: ["Platform Engineering"]
tags: ["GPT Astra", "Astro", "Trivy"]
draft: false
---

When I publish this post, the “Read the latest” link on the homepage should stop sending you to [my piece on Kubernetes fleets](/blog/post-1) and bring you here. I have a passing browser test for that link. Can it tell me whether I published this post?

I built Mostly Declarative with help from GPT Astra 6.3. Astra is the model. Astro is the framework that turns my Markdown into pages.

The link is a small example of a question I had to answer when I used Astra to work through the security findings on this site. What would I have to check before I could call the job done?

## Where the link gets its answer

I write a post in `src/content/blog/`. Astro reads the date, title and draft flag at the top of the file. My collection helper skips drafts and entries whose IDs start with a dash, including the blog index. Here’s how the homepage picks the three newest posts.

```ts
const posts = sortByDate(await getSinglePage("blog")).slice(0, 3);
const latest = posts[0];
```

The first post gets the link. Its ID goes after `/blog/`, and Astro uses that same ID to build the article page in `src/pages/blog/[single].astro`.

The Playwright test reads the first article heading on the homepage, follows “Read the latest” and compares the page heading with the title it just read. Then it checks the first heading in the [archive](/blog).

Now suppose I accidentally leave `draft: true` on this file. The fleet article stays in first place. The link opens it. The archive agrees. Every assertion passes, and the article I sat down to publish is missing.

## How I Used GPT Astra 6.3 to Reach Zero Reported Vulnerabilities

I asked Astra to help me clear the findings from Trivy, an open-source scanner. The interesting part was where the fixes belonged. I could have updated every JavaScript dependency in the build and still shipped the same vulnerable Alpine packages.

The Dockerfile builds the site in one stage. A second stage starts with Nginx on Alpine and copies in the generated files. That’s the image that serves this page. I used Astra to work through the findings in that image, and the fix fit on one line in the Nginx stage.

```dockerfile
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client zlib
```

The base image was pinned by digest. That kept the base consistent across builds, including the copies of those four packages it shipped with. The upgrade picked up fixes released since that image was built.

I wanted to be able to repeat the check. With Docker and Trivy installed, I can run this from the project root.

```shell
make docker-scan
```

The Make target builds the image first. Then it tells Trivy to scan the local image and exit with a failure if it finds vulnerabilities.

```shell
trivy image --image-src docker --exit-code 1 platform-pragmatist:latest
```

That local image matters. If I skip the rebuild, I can spend all afternoon editing the Dockerfile and scanning yesterday’s work.

On December 12, 2026, Trivy reported **zero vulnerabilities** in the rebuilt runtime image. The Nginx configuration check and HTTP smoke tests passed too. I wanted both answers. A clean scan wouldn’t tell me whether Nginx could start and serve a page.

That’s as far as I’ll take the word *zero*. A vulnerability disclosed tomorrow could show up in the same image even if I never touch the Dockerfile again. That’s why I keep the scan command alongside the build.

## Try it with two posts

In a local copy, leave the fleet article dated December 27, 2025. Add this article as the second published post, dated December 23, 2026. Before you open the homepage, write down the title you expect. Here’s the check I can make for this particular release in Playwright.

```ts
await page.goto("/");
await page.getByRole("link", { name: /read the latest/i }).click();
await expect(page).toHaveURL("/blog/building-mostly-declarative-with-gpt-astra");
await expect(page.getByRole("heading", { level: 1 })).toHaveText(
  "How I Built Mostly Declarative with GPT Astra 6.3",
);
```

Now mark this post as a draft and rebuild. The original link test can still pass. This check fails on the URL. Change the flag back to `false` and rebuild again.

I’d keep the original test for the next hundred posts. For the few minutes it takes to publish this one, I can get the expected title straight from the file I just wrote.
