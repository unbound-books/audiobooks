export type Status = "reading" | "want" | "finished";

export type Entry = {
  bookId: number;
  status: Status;
  /** how far into the book, from 0 to 1 */
  progress: number;
};

/** The most recently touched book comes first. */
export type Library = {
  entries: Entry[];
};

export function findEntry(library: Library, bookId: number): Entry | undefined {
  return library.entries.find((entry) => entry.bookId === bookId);
}

export function putEntry(library: Library, entry: Entry): Library {
  return { entries: [entry, ...library.entries.filter((e) => e.bookId !== entry.bookId)] };
}

export function removeBook(library: Library, event: { bookId: number }): Library {
  return { entries: library.entries.filter((e) => e.bookId !== event.bookId) };
}
