import type { BookSummary } from "../core/book";
import type { Downloads } from "../core/downloads";
import type { Library, Status } from "../core/library";
import { links } from "../core/route";
import { coverView, coverViews } from "./books";
import { isDownloaded } from "./downloads";

export const statusLabels: Record<Status, string> = {
  reading: "Reading",
  want: "Want to read",
  finished: "Finished",
};

/** The books being read, ready to pick up again. */
export function continueViews(library: Library, books: BookSummary[], downloads: Downloads) {
  return library.entries
    .filter((entry) => entry.status === "reading")
    .flatMap((entry) => {
      const book = books.find((b) => b.id === entry.bookId);
      if (!book) return [];
      return {
        cover: coverView(book, downloads),
        percent: Math.round(entry.progress * 100),
        downloaded: isDownloaded(downloads, book.id),
        readHref: links.read(book.id),
        listenHref: links.listen(book.id),
      };
    });
}

export function libraryViews(library: Library, books: BookSummary[], downloads: Downloads) {
  return (Object.keys(statusLabels) as Status[]).map((status) => ({
    status,
    label: statusLabels[status],
    covers: coverViews(
      library.entries
        .filter((entry) => entry.status === status)
        .flatMap((entry) => books.filter((b) => b.id === entry.bookId)),
      downloads,
    ),
  }));
}
