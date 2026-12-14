import { expect, test } from "@playwright/test";

test("reads a downloaded book and keeps the place", async ({ page }) => {
  await page.goto("/#/book/2701");
  await expect(page.getByRole("link", { name: "Read", exact: true })).toBeHidden();

  await page.getByRole("button", { name: "Download" }).click();
  await page.getByRole("link", { name: "Read", exact: true }).click();

  await expect(page.getByRole("heading", { name: "Chapter One" })).toBeVisible();
  await expect(page.getByText("It was a dark and stormy night.")).toBeVisible();

  const saved = page.waitForResponse("**/api/shelves/2701/progress");
  await page.getByRole("button", { name: /Next: Chapter Two/ }).click();
  await saved;
  await page.reload();

  await expect(page.getByRole("heading", { name: "Chapter Two" })).toBeVisible();
  await expect(page.getByText("The morning came at last.")).toBeVisible();
});
