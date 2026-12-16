import type { Shelf } from "@/core/book";
import type { Downloads } from "@/core/downloads";
import type { Library } from "@/core/library";
import { getBooks, loadPopular } from "@/io/catalog";
import { genreTiles, heroView, rankedViews, shelfViews } from "@/presentation/books";
import { continueViews } from "@/presentation/library";
import { useLoad } from "../hooks/useLoad";
import { Home } from "../pages/Home";

type Props = {
  genres: string[];
  shelves: Shelf[];
  library: Library;
  downloads: Downloads;
  onDownload: (bookId: number) => void;
};

export function HomeContainer({ genres, shelves, library, downloads, onDownload }: Props) {
  const ids = library.entries.map((entry) => entry.bookId);
  const mine = useLoad(ids.join(), () => getBooks(ids));
  const popular = useLoad("popular", loadPopular);
  // the hero tells more than the shelf knows about a book
  const first = shelves[0]?.books[0]?.id;
  const featured = useLoad(`featured ${first}`, () => getBooks(first ? [first] : []))?.[0];

  if (!featured || !mine || !popular) return null;

  const hero = heroView(featured, downloads);

  return (
    <Home
      hero={{ ...hero, download: { ...hero.download, onDownload: () => onDownload(featured.id) } }}
      continuing={continueViews(library, mine, downloads)}
      shelves={shelfViews(shelves, downloads)}
      ranked={rankedViews(popular, downloads)}
      tiles={genreTiles(genres, shelves)}
    />
  );
}
