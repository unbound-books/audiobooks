import { expect, test, type Page } from "@playwright/test";

// the backend keeps what it downloads, so each test has a book of its own

const downloadButton = (page: Page) => page.getByRole("button", { name: /^Download/ });
const progressWheel = (page: Page) => page.getByRole("progressbar", { name: "Downloading" });

async function downloadBook(page: Page, id: number) {
  await page.goto(`/#/book/${id}`);
  await downloadButton(page).click();
  await page.getByRole("menuitem", { name: "Plain text" }).click();
}

test("downloads a book, showing how far it is, and remembers it", async ({ page }) => {
  await downloadBook(page, 84);

  await expect(downloadButton(page)).toHaveText(/Downloading \d+%/);
  await expect(progressWheel(page)).toBeVisible();
  await expect(downloadButton(page)).toHaveText("Downloaded");
  await expect(progressWheel(page)).toBeHidden();

  await page.reload();

  await expect(downloadButton(page)).toHaveText("Downloaded");
});

test("picks the progress up again after a reload", async ({ page }) => {
  await downloadBook(page, 1342);
  await expect(downloadButton(page)).toHaveText(/Downloading \d+%/);

  await page.reload();

  await expect(downloadButton(page)).toHaveText(/Downloading \d+%/);
  await expect(downloadButton(page)).toHaveText("Downloaded");
});

test("says when a download fails", async ({ page }) => {
  await downloadBook(page, 11);

  await expect(page.getByRole("alert")).toHaveText("The download failed. Try again.");
  await expect(downloadButton(page)).toHaveText("Download");
});
