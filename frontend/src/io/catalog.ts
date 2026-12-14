import type { Book, Shelf } from "../core/book";
import catalog from "./catalog.json";
import samples from "./samples.json";

// stands in for the backend until there is one

const books: Book[] = catalog.books;
const byId = new Map(books.map((book) => [book.id, book]));

function respond<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(resolve, 150, value));
}

function pick(ids: number[]): Book[] {
  return ids.flatMap((id) => byId.get(id) ?? []);
}

function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function mostDownloaded(list: Book[]): Book[] {
  return [...list].sort((a, b) => b.downloads - a.downloads);
}

export function loadShelves(): Promise<Shelf[]> {
  return respond(catalog.shelves.map(({ genre, ids }) => ({ genre, books: pick(ids) })));
}

export function loadPopular(): Promise<Book[]> {
  return respond(mostDownloaded(books).slice(0, 9));
}

export function searchBooks(query: string, genre: string): Promise<Book[]> {
  const words = fold(query).split(/\W+/).filter(Boolean);
  const found = books.filter((book) => {
    const text = fold([book.title, ...book.authors, ...book.subjects].join(" "));
    return (!genre || book.genre === genre) && words.every((word) => text.includes(word));
  });

  return respond(mostDownloaded(found));
}

export function getBooks(ids: number[]): Promise<Book[]> {
  return respond(pick(ids));
}

export function getSimilar(id: number): Promise<Book[]> {
  const genre = byId.get(id)?.genre;

  return respond(mostDownloaded(books.filter((b) => b.genre === genre && b.id !== id)).slice(0, 12));
}

/** The opening paragraphs, for the few books we have them for. */
export function getSample(id: number): Promise<string[]> {
  return respond((samples as Record<string, string[]>)[id] ?? []);
}
