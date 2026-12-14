import type { BookSummary, SearchResult } from "./book";

/** What a search has shown so far. */
export type Found = SearchResult & {
  pages: number;
};

export function startResults(result: SearchResult): Found {
  return { ...result, pages: 1 };
}

/** Only the page that comes next is added, so that asking twice shows it once. */
export function addPage(found: Found, event: { page: number; books: BookSummary[] }): Found {
  if (event.page !== found.pages + 1) return found;
  return { ...found, books: [...found.books, ...event.books], pages: event.page };
}
