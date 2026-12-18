import { expect, test, type Page } from "@playwright/test";

/** Whether the text is on the screen, rather than on a page that is not showing. The book lives in a frame of its own. */
const onScreen = (page: Page, text: string) => async () => {
  for (const frame of page.frames().filter((frame) => frame.url().startsWith("blob:"))) {
    const shown = await frame.evaluate((text) => {
      const host = top!.document.querySelector("foliate-view")!.getBoundingClientRect();
      const offset = frameElement!.getBoundingClientRect();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!(node as Text).data.includes(text)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const { left, right } = range.getBoundingClientRect();
        return offset.left + left >= host.left && offset.left + right <= host.right;
      }
    }, text);
    if (shown !== undefined) return shown;
  }
  return false;
};

test("turns the pages of a downloaded book, keeps the place and shows its pictures", async ({ page }) => {
  const night = (n: number) => onScreen(page, `Night ${n} was dark and stormy.`);
  const heading = page.locator("header p").nth(1);
  const turn = async (direction: "Next" | "Previous") => {
    const saved = page.waitForResponse("**/api/shelves/2701/progress");
    await page.getByRole("button", { name: `${direction} page` }).click();
    await saved;
  };

  await page.goto("/#/book/2701");
  await expect(page.getByRole("link", { name: "Read", exact: true })).toBeHidden();
  await page.getByRole("button", { name: "Download" }).click();
  await page.getByRole("link", { name: "Read", exact: true }).click();

  await expect(heading).toHaveText("Chapter One");
  await expect.poll(night(1)).toBe(true);
  await expect.poll(night(60)).toBe(false);

  await turn("Next");
  await expect.poll(night(1)).toBe(false);
  const kept = await page.getByRole("slider").getAttribute("aria-valuenow");
  await page.reload();
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuenow", kept!);

  await page.getByRole("button", { name: "Chapters" }).click();
  await page.getByRole("menuitem", { name: "Chapter Two" }).click();
  await expect(heading).toHaveText("Chapter Two");
  await expect.poll(onScreen(page, "The morning came at last.")).toBe(true);
  const picture = page.frames().find((frame) => frame.url().startsWith("blob:"))!.locator("img");
  await expect(picture).toBeVisible();
  expect(await picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  // back from a chapter's first page is the last page of the one before
  await turn("Previous");
  await expect(heading).toHaveText("Chapter One");
  await expect.poll(night(60)).toBe(true);
});
