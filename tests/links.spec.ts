import { expect } from "@playwright/test";
import config from "../src/config/config.json" with { type: "json" };
import { routes, test } from "./site";

test("built pages link to valid destinations", async ({
  page,
  request,
  baseURL,
}) => {
  test.setTimeout(120_000);
  const ids = new Map<string, Set<string>>();
  const links = new Map<string, string>();
  const external = new Set<string>();
  const errors: string[] = [];
  const canonical = new URL(config.site.base_url).origin;

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.ok(), route).toBeTruthy();
    const { targets, references } = await page.evaluate(() => ({
      targets: Array.from(
        document.querySelectorAll("[id], a[name]"),
        (node) => node.id || node.getAttribute("name")!,
      ),
      references: Array.from(
        document.querySelectorAll("a[href],link[href],[src],video[poster]"),
      ).flatMap((node) =>
        ["href", "src", "poster"]
          .filter((attribute) => node.hasAttribute(attribute))
          .map((attribute) => ({
            raw: node.getAttribute(attribute)!,
            share: node.hasAttribute("data-share"),
          })),
      ),
    }));
    ids.set(route, new Set(targets));
    for (const { raw, share } of references) {
      if (!raw.trim() || raw === "#") {
        errors.push(`${route}: empty target '${raw}'`);
        continue;
      }
      if (!URL.canParse(raw, page.url())) {
        errors.push(`${route}: invalid URL ${raw}`);
        continue;
      }
      const url = new URL(raw, page.url());
      if (["mailto:", "tel:", "data:"].includes(url.protocol)) continue;
      if (!["http:", "https:"].includes(url.protocol)) {
        errors.push(`${route}: unexpected URL ${raw}`);
        continue;
      }
      if (raw.includes("&amp;"))
        errors.push(`${route}: double-escaped URL ${raw}`);
      if (url.origin === baseURL || url.origin === canonical) {
        links.set(url.pathname + url.search + url.hash, route);
      } else if (share) {
        // Validate article sharing actions without contacting social networks.
        const shared = url.searchParams.get("u") ?? url.searchParams.get("url");
        if (shared !== new URL(route, canonical).href) {
          errors.push(`${route}: incorrect article in ${raw}`);
        }
      } else external.add(url.href);
    }
  }

  for (const [target, source] of links) {
    const url = new URL(target, baseURL);
    const path = url.pathname.replace(/\/$/, "") || "/";
    if (!ids.has(path)) {
      const response = await request.get(url.href, { maxRedirects: 0 });
      if (!response.ok())
        errors.push(`${source} → ${target}: HTTP ${response.status()}`);
      await response.dispose();
    } else if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!ids.get(path)!.has(id))
        errors.push(`${source} → ${target}: missing fragment`);
    }
  }

  // Live third-party requests are opt-in so normal runs work offline.
  if (process.env.CHECK_EXTERNAL === "1") {
    for (const url of external) {
      try {
        const response = await request.get(url, { timeout: 10000 });
        const status = response.status();
        if ([401, 403, 429, 999].includes(status))
          console.warn(`Unverified: HTTP ${status} ${url}`);
        else if (!response.ok()) errors.push(`HTTP ${status} ${url}`);
        await response.dispose();
      } catch (error) {
        errors.push(`${url}: ${String(error).split("\n")[0]}`);
      }
    }
  }
  console.log(
    `${routes.length} pages, ${links.size} local targets, ${external.size} external targets`,
  );
  expect(errors).toEqual([]);
});
