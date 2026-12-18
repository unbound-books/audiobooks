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

/** What a chapter is made of, in reading order. */
export type Block = { type: "paragraph"; text: string } | { type: "picture"; link: string };

export type Shelf = {
  genre: string;
  books: BookSummary[];
};

export type SearchResult = {
  books: BookSummary[];
  /** how many match, of which books may be only the first */
  total: number;
};
