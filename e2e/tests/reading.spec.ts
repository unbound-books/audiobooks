import { expect, test } from "@playwright/test";

test("turns the pages of a downloaded book, keeps the place and shows its pictures", async ({ page }) => {
  const night = (n: number) => page.getByText(`Night ${n} was dark and stormy.`);
  const turn = async (direction: "Next" | "Previous") => {
    const saved = page.waitForResponse("**/api/shelves/2701/progress");
    await page.getByRole("button", { name: `${direction} page` }).click();
    await saved;
  };

  await page.goto("/#/book/2701");
  await expect(page.getByRole("link", { name: "Read", exact: true })).toBeHidden();
  await page.getByRole("button", { name: "Download" }).click();
  await page.getByRole("link", { name: "Read", exact: true }).click();

  await expect(night(1)).toBeInViewport();
  await expect(night(60)).not.toBeInViewport();

  await turn("Next");
  await expect(night(1)).not.toBeInViewport();
  const kept = await page.locator("span.bg-primary\\/25").textContent();
  await page.reload();
  await expect(page.getByText(kept!)).toBeInViewport();

  await page.getByRole("button", { name: "Chapters" }).click();
  await page.getByRole("menuitem", { name: "Chapter Two" }).click();
  await expect(page.getByText("The morning came at last.")).toBeInViewport();
  const picture = page.locator("article img");
  await expect(picture).toBeInViewport();
  expect(await picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  // back from a chapter's first page is the last page of the one before
  await turn("Previous");
  await expect(night(60)).toBeInViewport();
});
