import { expect, test } from "vitest";
import {
  forgetUnderWay,
  keepBooks,
  noDownloads,
  startDownload,
  trackDownload,
} from "../src/core/downloads";
import { downloadProgress, downloadView } from "../src/presentation/downloads";

const half = { bookId: 84, state: "downloading" as const, received: 5, total: 10 };

test("keeps only the latest of each book", () => {
  const started = startDownload(noDownloads, { bookId: 84 });

  expect(trackDownload(started, half).items).toEqual([half]);
});

test("shows progress only while downloading, without a percent until the size is known", () => {
  const started = startDownload(noDownloads, { bookId: 84 });

  expect(downloadProgress(started, 84)).toEqual({ percent: null });
  expect(downloadProgress(trackDownload(started, half), 84)).toEqual({ percent: 50 });
  expect(downloadProgress(trackDownload(started, { ...half, state: "done" }), 84)).toBeUndefined();
});

test("knows which books are downloaded", () => {
  const kept = keepBooks(noDownloads, { bookIds: [84] });

  expect(downloadView(kept, 84).downloaded).toBe(true);
  expect(downloadView(kept, 11).downloaded).toBe(false);
});

test("forgets what was under way and keeps the rest", () => {
  const kept = keepBooks(noDownloads, { bookIds: [11] });

  expect(forgetUnderWay(trackDownload(kept, half))).toEqual(kept);
});
