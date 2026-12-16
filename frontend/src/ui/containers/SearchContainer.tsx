import type { Downloads } from "@/core/downloads";
import { links } from "@/core/route";
import { coverViews, genreTiles } from "@/presentation/books";
import { useSearch } from "../hooks/useSearch";
import { SearchPage } from "../pages/SearchPage";

type Props = { query: string; genre: string; genres: string[]; downloads: Downloads };

export function SearchContainer({ query, genre, genres, downloads }: Props) {
  const [result, loadMore] = useSearch(query, genre);
  const filters = ["", ...genres].map((name) => ({
    label: name || "All",
    href: links.search(query, name),
    active: name === genre,
  }));

  if (!result) return null;

  return (
    <SearchPage
      title={query ? `${result.total} results for “${query}”` : genre || "Discover"}
      filters={filters}
      tiles={query || genre ? [] : genreTiles(genres, [])}
      covers={coverViews(result.books, downloads)}
      onLoadMore={result.books.length < result.total ? loadMore : undefined}
    />
  );
}
