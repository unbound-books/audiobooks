import type { Downloads } from "@/core/downloads";
import type { Library } from "@/core/library";
import { getBooks } from "@/io/catalog";
import { libraryViews } from "@/presentation/library";
import { useLoad } from "../hooks/useLoad";
import { LibraryPage } from "../pages/LibraryPage";

type Props = { library: Library; downloads: Downloads };

export function LibraryContainer({ library, downloads }: Props) {
  const ids = library.entries.map((entry) => entry.bookId);
  const books = useLoad(ids.join(), () => getBooks(ids));

  if (!books) return null;

  return <LibraryPage shelves={libraryViews(library, books, downloads)} />;
}
