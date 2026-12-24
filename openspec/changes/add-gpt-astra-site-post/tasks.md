# Tasks

## 1. Ground the story

- [ ] 1.1 Confirm one example with Jake or his session notes. Identify the request, GPT Astra 6.3’s contribution and Jake’s review decision. Verify each attribution against that account and use quotes only for exact wording.
- [ ] 1.2 Trace the latest-post link through `src/lib/contentParser.astro`, `src/pages/index.astro` and `src/pages/blog/[single].astro`. Check the explanation against `tests/e2e.spec.ts` and identify where the test gets its expected title.

## 2. Write the field note

- [ ] 2.1 Create `src/content/blog/building-mostly-declarative-with-gpt-astra.md` with Jake Walden’s byline, date, description, categories, tags and publication flag. Verify the frontmatter against `src/content.config.ts` with `npm run check`.
- [ ] 2.2 Write the first-person account around the confirmed exchange. Connect it to the latest-post example, keeping the example separate if the model worked on another feature. Verify the article distinguishes the model from Astro and includes a reproducible check using a known newer title.

## 3. Check the reading experience

- [ ] 3.1 Run `npm test` and confirm the production build and Playwright checks pass. In preview, find the post through search and the blog archive, then verify “Read the latest” opens the expected newest article by title and URL.
