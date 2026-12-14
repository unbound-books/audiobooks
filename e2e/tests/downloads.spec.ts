import { expect, test, type Page } from "@playwright/test";

// the backend keeps what it downloads, so each test has a book of its own

const downloadButton = (page: Page) => page.getByRole("button", { name: /^Download/ });
// only a downloaded book can be read
const readLink = (page: Page) => page.getByRole("link", { name: "Read", exact: true });
// the wheel on one book's cover, as other tests may be downloading theirs at the same time
const progressWheel = (page: Page, title: string) =>
  page.getByRole("article", { name: title }).getByRole("progressbar", { name: "Downloading" });

async function downloadBook(page: Page, id: number) {
  await page.goto(`/#/book/${id}`);
  await downloadButton(page).click();
}

test("downloads a book, showing how far it is, and remembers it", async ({ page }) => {
  await downloadBook(page, 84);

  await expect(downloadButton(page)).toHaveText(/Downloading \d+%/);
  await expect(progressWheel(page, "Frankenstein")).toBeVisible();
  await expect(readLink(page)).toBeVisible();
  await expect(progressWheel(page, "Frankenstein")).toBeHidden();

  await page.reload();

  await expect(readLink(page)).toBeVisible();
});

test("picks the progress up again after a reload", async ({ page }) => {
  await downloadBook(page, 1342);
  await expect(downloadButton(page)).toHaveText(/Downloading \d+%/);

  await page.reload();

  await expect(downloadButton(page)).toHaveText(/Downloading \d+%/);
  await expect(readLink(page)).toBeVisible();
});

test("says when a download fails", async ({ page }) => {
  await downloadBook(page, 11);

  await expect(page.getByRole("alert")).toHaveText("The download failed. Try again.");
  await expect(downloadButton(page)).toHaveText("Download");
});
