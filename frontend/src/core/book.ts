/** What tells a book apart in a list. */
export type BookSummary = {
  id: number;
  title: string;
  authors: string[];
  downloads: number;
  genres: string[];
};

export type Book = BookSummary & {
  synopsis: string;
  subjects: string[];
};

/** An entry of a book's table of contents, indented by how deep in it sits. */
export type Chapter = { title: string; href: string; depth: number };

export type Shelf = {
  genre: string;
  books: BookSummary[];
};

export type SearchResult = {
  books: BookSummary[];
  /** how many match, of which books may be only the first */
  total: number;
};
