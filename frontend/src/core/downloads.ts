export type Download = {
  bookId: number;
  state: "downloading" | "done" | "failed";
  /** in bytes */
  received: number;
  /** in bytes, when it is known */
  total: number | null;
};

/** The latest of each book, whether under way or already kept. */
export type Downloads = {
  items: Download[];
};

export const noDownloads: Downloads = { items: [] };

export function trackDownload(downloads: Downloads, event: Download): Downloads {
  return { items: [...downloads.items.filter((item) => item.bookId !== event.bookId), event] };
}

export function startDownload(downloads: Downloads, event: { bookId: number }): Downloads {
  return trackDownload(downloads, { ...event, state: "downloading", received: 0, total: null });
}

export function failDownload(downloads: Downloads, event: { bookId: number }): Downloads {
  return trackDownload(downloads, { ...event, state: "failed", received: 0, total: null });
}

export function keepBooks(downloads: Downloads, event: { bookIds: number[] }): Downloads {
  return event.bookIds.reduce(
    (kept, bookId) => trackDownload(kept, { bookId, state: "done", received: 0, total: null }),
    downloads,
  );
}

/** Drops what was under way, for when the server is about to tell it all again. */
export function forgetUnderWay(downloads: Downloads): Downloads {
  return { items: downloads.items.filter((item) => item.state !== "downloading") };
}
