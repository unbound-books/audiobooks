import type { Book, BookSummary, SearchResult, Shelf } from "../core/book";

/** Nothing when there is no such thing. */
async function get<T>(path: string): Promise<T | null> {
  const response = await fetch(`/api/catalog/${path}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Couldn't load the catalog: ${response.status}`);
  return response.json();
}

export async function loadShelves(): Promise<Shelf[]> {
  return (await get<Shelf[]>("genres")) ?? [];
}

export async function loadGenres(): Promise<string[]> {
  return (await get<string[]>("genre-names")) ?? [];
}

export async function loadPopular(): Promise<BookSummary[]> {
  return (await get<BookSummary[]>("popular")) ?? [];
}

export async function searchBooks(query: string, genre: string, page: number): Promise<SearchResult> {
  const params = new URLSearchParams({ page: `${page}` });
  if (query) params.set("q", query);
  if (genre) params.set("genre", genre);

  return (await get<SearchResult>(`books?${params}`)) ?? { books: [], total: 0 };
}

/** Leaves out the ones the catalog doesn't know. */
export async function getBooks(ids: number[]): Promise<Book[]> {
  const books = await Promise.all(ids.map((id) => get<Book>(`books/${id}`)));
  return books.flatMap((book) => book ?? []);
}

export async function getSimilar(id: number): Promise<Shelf[]> {
  return (await get<Shelf[]>(`books/${id}/similar`)) ?? [];
}
