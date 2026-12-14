import type { Shelf } from "@/core/book";
import type { Library } from "@/core/library";
import { getBooks, loadPopular } from "@/io/catalog";
import { genreTiles, heroView, rankedViews, shelfViews } from "@/presentation/books";
import { continueViews } from "@/presentation/library";
import { useLoad } from "../hooks/useLoad";
import { Home } from "../pages/Home";

export function HomeContainer({ shelves, library }: { shelves: Shelf[]; library: Library }) {
  const ids = library.entries.map((entry) => entry.bookId);
  const mine = useLoad(ids.join(), () => getBooks(ids));
  const popular = useLoad("popular", loadPopular);
  const featured = shelves[0]?.books[0];

  if (!featured || !mine || !popular) return null;

  return (
    <Home
      hero={heroView(featured)}
      continuing={continueViews(library, mine)}
      shelves={shelfViews(shelves)}
      ranked={rankedViews(popular)}
      tiles={genreTiles(shelves)}
    />
  );
}
