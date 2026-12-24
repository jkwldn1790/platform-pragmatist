# Proposal

## Why

The homepage of Mostly Declarative says AI can build a demo before lunch. What happens when the next post goes live? Jake Walden can use the site itself to show readers where GPT Astra 6.3 helped him build it and how he checks the result.

## What Changes

- Write one first-person field note titled **How I Built Mostly Declarative with GPT Astra 6.3**. Open with the “Read the latest” link and the question of where it should point once this very article appears.
- Reconstruct one real exchange from the build in Jake’s words. Explain what he asked for, what the model contributed, and one decision he made after reviewing the result. Use the author’s account for attribution.
- Follow a Markdown post from the blog collection to the homepage. Show how the existing Playwright test compares the first article’s heading with the page the link opens. Explain what that check misses if both views show the same stale article.
- Close with a practical exercise for readers. Add a second dated post and check its expected title against the link destination. Distinguish GPT Astra 6.3, the model, from Astro, the site framework.

## Capabilities

### New Capabilities

None. This is an editorial addition using existing publishing behavior.

### Modified Capabilities

None.

## Impact

One Markdown entry under `src/content/blog/` will use the existing article template, archive, homepage and search index. No changes to routing, dependencies, tests or model integrations are planned.
