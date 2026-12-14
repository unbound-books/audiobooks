import type { Shelf } from "@/core/book";
import { links } from "@/core/route";
import { searchBooks } from "@/io/catalog";
import { coverView, genreTiles } from "@/presentation/books";
import { useLoad } from "../hooks/useLoad";
import { SearchPage } from "../pages/SearchPage";

type Props = { query: string; genre: string; shelves: Shelf[] };

export function SearchContainer({ query, genre, shelves }: Props) {
  const books = useLoad(`${query}|${genre}`, () => searchBooks(query, genre));
  const filters = ["", ...shelves.map((shelf) => shelf.genre)].map((name) => ({
    label: name || "All",
    href: links.search(query, name),
    active: name === genre,
  }));

  if (!books) return null;

  return (
    <SearchPage
      title={query ? `${books.length} results for “${query}”` : genre || "Discover"}
      filters={filters}
      tiles={query || genre ? [] : genreTiles(shelves)}
      covers={books.map(coverView)}
    />
  );
}
