import { readdirSync } from "node:fs";
import { test as base, expect } from "@playwright/test";

// Include pages that are absent from the sitemap, such as the 404 template.
export const routes = readdirSync("dist", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html"))
  .map(
    (file) =>
      "/" +
      file
        .split("\\")
        .join("/")
        .replace(/(^|\/)index\.html$/, ""),
  )
  .sort();

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    // Keep third-party media and embeds out of the local test suite.
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      return url.origin === baseURL ? route.continue() : route.abort();
    });
    await use(page);
    expect(errors).toEqual([]);
  },
});
