import { expect, test } from "@playwright/test";

test("finds a book from the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Pride and Prejudice" })).toBeVisible();

  await page.getByRole("searchbox").fill("dracula");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("1 results for “dracula”");
  await page.getByRole("link", { name: "Dracula" }).first().click();

  await expect(page.getByText("About Dracula.")).toBeVisible();
});

test("shows more of a long list when asked", async ({ page }) => {
  await page.goto("/#/search?genre=Poetry");
  await expect(page.getByRole("article")).toHaveCount(100);

  await page.getByRole("button", { name: "Load more" }).click();

  await expect(page.getByRole("article")).toHaveCount(120);
  await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
});
