import type { Book, Shelf } from "../core/book";
import { links } from "../core/route";

export type CoverView = {
  id: number;
  href: string;
  title: string;
  author: string;
  background: string;
};

/** "Austen, Jane" reads as "Jane Austen". */
export function readableName(name: string): string {
  const [last, first] = name.split(", ");
  if (!first) return name;
  // the full names in parentheses only help to tell authors apart
  return `${first.replace(/ \(.*\)/, "")} ${last}`;
}

export function authorLine(authors: string[]): string {
  return authors.map(readableName).join(" & ");
}

/** Leaves out subtitles, which don't fit on a cover. */
export function shortTitle(title: string): string {
  return title.split(/[;:]/)[0].trim();
}

/** The same book always gets the same colours. */
export function coverBackground(bookId: number): string {
  // the golden angle keeps the hues of close ids far apart
  const hue = Math.round((bookId * 137.508) % 360);
  const x = 15 + (bookId % 70);
  const color = (turn: number, lightness: number, chroma: number) =>
    `oklch(${lightness} ${chroma} ${(hue + turn) % 360})`;

  return [
    `radial-gradient(90% 60% at ${x}% 8%, ${color(50, 0.78, 0.16)}, transparent 70%)`,
    `radial-gradient(80% 70% at ${100 - x}% 55%, ${color(320, 0.58, 0.2)}, transparent 72%)`,
    `linear-gradient(165deg, ${color(0, 0.46, 0.14)}, ${color(20, 0.17, 0.05)})`,
  ].join(", ");
}

/** The catalog ends its synopses with a note about how they were written. */
export function blurb(synopsis: string): string {
  return synopsis.replace(/\s*\(This is an automatically generated summary\.\)$/, "");
}

export function compactCount(count: number): string {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(count);
}

export function coverView(book: Book): CoverView {
  return {
    id: book.id,
    href: links.book(book.id),
    title: shortTitle(book.title),
    author: authorLine(book.authors),
    background: coverBackground(book.id),
  };
}

export function shelfViews(shelves: Shelf[]) {
  return shelves.map((shelf) => ({
    title: shelf.genre,
    href: links.search("", shelf.genre),
    covers: shelf.books.map(coverView),
  }));
}

export function heroView(book: Book) {
  return {
    genre: book.genre,
    cover: coverView(book),
    synopsis: blurb(book.synopsis),
    readHref: links.read(book.id),
    listenHref: links.listen(book.id),
  };
}

export function bookView(book: Book) {
  return {
    ...heroView(book),
    title: book.title,
    downloads: compactCount(book.downloads),
    subjects: book.subjects.map((subject) => ({
      label: subject.replaceAll(" -- ", " · "),
      href: links.search(subject.split(" -- ")[0]),
    })),
  };
}

export function rankedViews(books: Book[]) {
  return books.map((book, index) => ({
    rank: index + 1,
    cover: coverView(book),
    detail: `${book.genre} · ${compactCount(book.downloads)} downloads`,
  }));
}

export function genreTiles(shelves: Shelf[]) {
  return shelves.map((shelf) => ({
    name: shelf.genre,
    href: links.search("", shelf.genre),
    background: coverBackground(shelf.books[0]?.id ?? 0),
  }));
}
