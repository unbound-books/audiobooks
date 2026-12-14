import type { Downloads } from "../core/downloads";

export type Progress = {
  /** unknown until the size is */
  percent: number | null;
};

/** How far the book's download is, if one is under way. */
export function downloadProgress(downloads: Downloads, bookId: number): Progress | undefined {
  const item = downloads.items.find((d) => d.bookId === bookId && d.state === "downloading");
  if (!item) return undefined;

  const percent = item.total ? Math.min(100, Math.floor((item.received / item.total) * 100)) : null;
  return { percent };
}

export function isDownloaded(downloads: Downloads, bookId: number): boolean {
  return downloads.items.some((d) => d.bookId === bookId && d.state === "done");
}

export function downloadView(downloads: Downloads, bookId: number) {
  const progress = downloadProgress(downloads, bookId);
  const percent = progress?.percent;

  return {
    downloaded: isDownloaded(downloads, bookId),
    busy: progress !== undefined,
    label: !progress ? "Download" : percent === null ? "Downloading" : `Downloading ${percent}%`,
    failed: downloads.items.some((d) => d.bookId === bookId && d.state === "failed"),
  };
}
