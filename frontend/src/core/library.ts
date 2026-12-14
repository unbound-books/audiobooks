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

function putFirst(library: Library, entry: Entry): Library {
  return { entries: [entry, ...library.entries.filter((e) => e.bookId !== entry.bookId)] };
}

export function setStatus(library: Library, event: { bookId: number; status: Status }): Library {
  const progress = findEntry(library, event.bookId)?.progress ?? 0;

  return putFirst(library, { ...event, progress: event.status === "finished" ? 1 : progress });
}

export function removeBook(library: Library, event: { bookId: number }): Library {
  return { entries: library.entries.filter((e) => e.bookId !== event.bookId) };
}

export function updateProgress(
  library: Library,
  event: { bookId: number; progress: number },
): Library {
  const progress = Math.min(1, Math.max(0, event.progress));

  return putFirst(library, { bookId: event.bookId, status: "reading", progress });
}
