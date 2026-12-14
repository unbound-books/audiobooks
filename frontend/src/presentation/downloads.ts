import type { Downloads, Format } from "../core/downloads";

export type Progress = {
  /** unknown until the size is */
  percent: number | null;
};

const formatLabels: Record<Format, string> = {
  epub: "EPUB",
  txt: "Plain text",
};

/** How far the book's download is, if one is under way. */
export function downloadProgress(downloads: Downloads, bookId: number): Progress | undefined {
  const item = downloads.items.find((d) => d.bookId === bookId && d.state === "downloading");
  if (!item) return undefined;

  const percent = item.total ? Math.min(100, Math.floor((item.received / item.total) * 100)) : null;
  return { percent };
}

export function downloadView(downloads: Downloads, bookId: number) {
  const items = downloads.items.filter((d) => d.bookId === bookId);
  const progress = downloadProgress(downloads, bookId);
  const kept = items.some((d) => d.state === "done");

  return {
    label: progress
      ? progress.percent === null
        ? "Downloading"
        : `Downloading ${progress.percent}%`
      : kept
        ? "Downloaded"
        : "Download",
    failed: !progress && items.some((d) => d.state === "failed"),
    formats: (Object.keys(formatLabels) as Format[]).map((format) => {
      const state = items.find((d) => d.format === format)?.state;
      return {
        format,
        label: formatLabels[format],
        kept: state === "done",
        busy: state === "downloading",
      };
    }),
  };
}
