import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { routes, test } from "./site";

async function checkAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const failures = violations.flatMap((rule) =>
    rule.nodes.map(
      (node) =>
        `${rule.id} ${node.target}: ${node.failureSummary} ${rule.helpUrl}`,
    ),
  );
  expect(failures).toEqual([]);
}

for (const theme of ["light", "dark"]) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme,
      );
    });
    for (const route of routes) {
      test(route, async ({ page }) => {
        const response = await page.goto(route);
        expect(response?.ok(), route).toBeTruthy();
        const root = page.locator("html");
        if (theme === "dark") await expect(root).toHaveClass(/\bdark\b/);
        else await expect(root).not.toHaveClass(/\bdark\b/);
        await expect(page.getByRole("main")).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(
          overflow,
          "Horizontal page overflow in pixels",
        ).toBeLessThanOrEqual(0);
        await checkAccessibility(page);
      });
    }
    test("interactive controls", async ({ page, isMobile }) => {
      await page.goto("/");
      if (isMobile) {
        const menu = page.getByRole("button", { name: "Menu" });
        await menu.click();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await checkAccessibility(page);
        await menu.click();
      }
      await page.getByRole("button", { name: "Search posts" }).click();
      await page.getByRole("searchbox").fill("Fleet");
      await expect(
        page.getByRole("dialog").getByRole("link").first(),
      ).toBeVisible();
      await checkAccessibility(page);
    });
  });
}
