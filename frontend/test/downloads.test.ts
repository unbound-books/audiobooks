import { expect, test } from "vitest";
import {
  forgetUnderWay,
  keepBooks,
  noDownloads,
  startDownload,
  trackDownload,
} from "../src/core/downloads";
import { downloadProgress, downloadView } from "../src/presentation/downloads";

const half = {
  bookId: 84,
  format: "epub" as const,
  state: "downloading" as const,
  received: 5,
  total: 10,
};

test("keeps only the latest of each book and format", () => {
  const started = startDownload(noDownloads, { bookId: 84, format: "epub" });

  expect(trackDownload(started, half).items).toEqual([half]);
});

test("shows progress only while downloading, without a percent until the size is known", () => {
  const started = startDownload(noDownloads, { bookId: 84, format: "epub" });

  expect(downloadProgress(started, 84)).toEqual({ percent: null });
  expect(downloadProgress(trackDownload(started, half), 84)).toEqual({ percent: 50 });
  expect(downloadProgress(trackDownload(started, { ...half, state: "done" }), 84)).toBeUndefined();
});

test("marks the kept formats", () => {
  const view = downloadView(keepBooks(noDownloads, { books: [{ bookId: 84, format: "txt" }] }), 84);

  expect(view.label).toBe("Downloaded");
  expect(view.formats.map((f) => [f.format, f.kept])).toEqual([["epub", false], ["txt", true]]);
});

test("forgets what was under way and keeps the rest", () => {
  const kept = keepBooks(noDownloads, { books: [{ bookId: 11, format: "txt" }] });

  expect(forgetUnderWay(trackDownload(kept, half))).toEqual(kept);
});
