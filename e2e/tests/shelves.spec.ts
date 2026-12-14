import { expect, test } from "@playwright/test";

test("finds a shelved book again in another browser", async ({ page, browser }) => {
  await page.goto("/#/book/345");
  await page.getByRole("button", { name: "Add to library" }).click();
  const saved = page.waitForResponse("**/api/shelves/345/status");
  await page.getByRole("menuitem", { name: "Want to read" }).click();
  await saved;
  await expect(page.getByRole("button", { name: "Want to read" })).toBeVisible();

  const other = await browser.newPage();
  await other.goto("/#/library");
  await other.getByRole("tab", { name: /Want to read/ }).click();

  await expect(other.getByRole("tabpanel").getByTitle("Dracula")).toBeVisible();
  await other.close();
});
