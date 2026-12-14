import type { Shelf } from "@/core/book";
import type { Downloads } from "@/core/downloads";
import { links } from "@/core/route";
import { coverViews, genreTiles } from "@/presentation/books";
import { useSearch } from "../hooks/useSearch";
import { SearchPage } from "../pages/SearchPage";

type Props = { query: string; genre: string; shelves: Shelf[]; downloads: Downloads };

export function SearchContainer({ query, genre, shelves, downloads }: Props) {
  const [result, loadMore] = useSearch(query, genre);
  const filters = ["", ...shelves.map((shelf) => shelf.genre)].map((name) => ({
    label: name || "All",
    href: links.search(query, name),
    active: name === genre,
  }));

  if (!result) return null;

  return (
    <SearchPage
      title={query ? `${result.total} results for “${query}”` : genre || "Discover"}
      filters={filters}
      tiles={query || genre ? [] : genreTiles(shelves)}
      covers={coverViews(result.books, downloads)}
      onLoadMore={result.books.length < result.total ? loadMore : undefined}
    />
  );
}
