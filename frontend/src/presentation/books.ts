import type { Book, BookSummary, Shelf } from "../core/book";
import type { Downloads } from "../core/downloads";
import { links } from "../core/route";
import { downloadProgress, downloadView, type Progress } from "./downloads";

export type CoverView = {
  id: number;
  href: string;
  title: string;
  author: string;
  background: string;
  /** set while the book is downloading */
  downloading?: Progress;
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

export function coverView(book: BookSummary, downloads: Downloads): CoverView {
  return {
    id: book.id,
    href: links.book(book.id),
    title: shortTitle(book.title),
    author: authorLine(book.authors),
    background: coverBackground(book.id),
    downloading: downloadProgress(downloads, book.id),
  };
}

export function coverViews(books: BookSummary[], downloads: Downloads): CoverView[] {
  return books.map((book) => coverView(book, downloads));
}

export function shelfViews(shelves: Shelf[], downloads: Downloads) {
  return shelves.map((shelf) => ({
    title: shelf.genre,
    href: links.search("", shelf.genre),
    covers: coverViews(shelf.books, downloads),
  }));
}

/** More of each kind the book is. */
export function similarViews(similar: Shelf[], downloads: Downloads) {
  return shelfViews(similar, downloads).map((shelf) => ({ ...shelf, title: `More in ${shelf.title}` }));
}

export function heroView(book: Book, downloads: Downloads) {
  return {
    genres: book.genres,
    cover: coverView(book, downloads),
    synopsis: blurb(book.synopsis),
    readHref: links.read(book.id),
    listenHref: links.listen(book.id),
    download: downloadView(downloads, book.id),
  };
}

export function bookView(book: Book, downloads: Downloads) {
  return {
    ...heroView(book, downloads),
    title: book.title,
    downloads: compactCount(book.downloads),
    subjects: book.subjects.map((subject) => ({
      label: subject.replaceAll(" -- ", " · "),
      href: links.search(subject.split(" -- ")[0]),
    })),
  };
}

export function rankedViews(books: BookSummary[], downloads: Downloads) {
  return books.map((book, index) => ({
    rank: index + 1,
    cover: coverView(book, downloads),
    detail: [book.genres.join(", "), `${compactCount(book.downloads)} downloads`].filter(Boolean).join(" · "),
  }));
}

/** A genre with a shelf takes its colours from the shelf's first book. */
export function genreTiles(genres: string[], shelves: Shelf[]) {
  return genres.map((genre, index) => ({
    name: genre,
    href: links.search("", genre),
    background: coverBackground(shelves.find((shelf) => shelf.genre === genre)?.books[0]?.id ?? index),
  }));
}
