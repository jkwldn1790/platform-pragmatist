import { expect } from "@playwright/test";
import { test } from "./site";

test("homepage links lead to the latest article and archive", async ({
  page,
}) => {
  await page.goto("/");
  const article = page
    .getByRole("main")
    .getByRole("article")
    .first()
    .getByRole("heading");
  const title = await article.innerText();
  await page.getByRole("link", { name: /read the latest/i }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await page.goBack();
  await page.getByRole("link", { name: /all writing/i }).click();
  await expect(page).toHaveURL("/blog");
  await expect(
    page.getByRole("article").first().getByRole("heading"),
  ).toHaveText(title);
});

test("keyboard navigation skips to content and opens About", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const nav = page.getByRole("navigation", { name: "Main" });
  const about = nav.getByRole("link", { name: "About" });
  if (isMobile) {
    const menu = nav.getByRole("button", { name: "Menu" });
    await expect(about).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await about.focus();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(about).toBeHidden();
    await menu.press("Enter");
  }
  await about.click();
  await expect(page).toHaveURL("/about");
});

test("search handles no results, Escape and keyboard selection", async ({
  page,
}) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Search posts" });
  await open.click();
  const dialog = page.getByRole("dialog");
  const input = dialog.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("zz-no-such-article");
  await expect(dialog.getByText(/No results for/)).toBeVisible();
  await input.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await page.keyboard.press("Control+k");
  await input.fill("Fleet Management");
  const result = dialog.getByRole("link", {
    name: /Fleet Management, the new Everest/i,
  });
  await expect(result).toBeVisible();
  await input.press("ArrowDown");
  await expect(result).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/blog/post-1");
});

test("theme persists after reload", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("checkbox", { name: "Dark mode" });
  const dark = await toggle.isChecked();
  await toggle.press("Space");
  await page.reload();
  await expect(toggle).toBeChecked({ checked: !dark });
  expect(
    await page
      .locator("html")
      .evaluate((root) => root.classList.contains("dark")),
  ).toBe(!dark);
});

test("article contents and code copying", async ({
  page,
  context,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: baseURL,
  });
  await page.goto("/blog/post-1");
  const snippet = await page.locator("pre code").first().textContent();
  await page.getByRole("button", { name: "Copy", exact: true }).first().click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(snippet);
  const section = page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "Rolling out changes" });
  await section.click();
  await expect(page).toHaveURL(/#rolling-out-changes$/);
  await expect(section).toHaveAttribute("aria-current", "location");
  await expect(page.locator("#rolling-out-changes")).toBeInViewport();
});

test("missing pages return 404 and offer a way home", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
});
