import type { Book } from "../core/book";
import type { Library, Status } from "../core/library";
import { links } from "../core/route";
import { coverView } from "./books";

export const statusLabels: Record<Status, string> = {
  reading: "Reading",
  want: "Want to read",
  finished: "Finished",
};

/** The books being read, ready to pick up again. */
export function continueViews(library: Library, books: Book[]) {
  return library.entries
    .filter((entry) => entry.status === "reading")
    .flatMap((entry) => {
      const book = books.find((b) => b.id === entry.bookId);
      if (!book) return [];
      return {
        cover: coverView(book),
        percent: Math.round(entry.progress * 100),
        readHref: links.read(book.id),
        listenHref: links.listen(book.id),
      };
    });
}

export function libraryViews(library: Library, books: Book[]) {
  return (Object.keys(statusLabels) as Status[]).map((status) => ({
    status,
    label: statusLabels[status],
    covers: library.entries
      .filter((entry) => entry.status === status)
      .flatMap((entry) => books.filter((b) => b.id === entry.bookId).map(coverView)),
  }));
}
