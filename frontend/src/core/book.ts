export type Book = {
  id: number;
  title: string;
  authors: string[];
  genre: string;
  synopsis: string;
  subjects: string[];
  downloads: number;
};

export type Shelf = {
  genre: string;
  books: Book[];
};
