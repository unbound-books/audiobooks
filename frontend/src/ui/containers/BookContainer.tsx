import type { Downloads } from "@/core/downloads";
import { findEntry, type Library, type Status } from "@/core/library";
import { getBooks, getSimilar } from "@/io/catalog";
import { bookView, similarViews } from "@/presentation/books";
import { statusLabels } from "@/presentation/library";
import type { LibraryActions } from "../hooks/useLibrary";
import { useLoad } from "../hooks/useLoad";
import { BookPage } from "../pages/BookPage";

type Props = {
  id: number;
  library: Library;
  actions: LibraryActions;
  downloads: Downloads;
  onDownload: (bookId: number) => void;
};

export function BookContainer({ id, library, actions, downloads, onDownload }: Props) {
  const book = useLoad(`book ${id}`, () => getBooks([id]))?.[0];
  const similar = useLoad(`similar ${id}`, () => getSimilar(id));
  const status = findEntry(library, id)?.status;

  // the similar books take longer, and the page doesn't wait for them
  if (!book) return null;

  const view = bookView(book, downloads);

  return (
    <BookPage
      {...view}
      shelfLabel={status ? statusLabels[status] : "Add to library"}
      statuses={(Object.keys(statusLabels) as Status[]).map((option) => ({
        label: statusLabels[option],
        selected: option === status,
        onSelect: () => actions.shelve(id, option),
      }))}
      onRemove={status && (() => actions.unshelve(id))}
      download={{ ...view.download, onDownload: () => onDownload(id) }}
      similar={similarViews(similar ?? [], downloads)}
    />
  );
}
