import { findEntry, removeBook, setStatus, type Library, type Status } from "@/core/library";
import { getBooks, getSimilar } from "@/io/catalog";
import { bookView, coverView } from "@/presentation/books";
import { statusLabels } from "@/presentation/library";
import { useLoad } from "../hooks/useLoad";
import { BookPage } from "../pages/BookPage";

type Props = {
  id: number;
  library: Library;
  onChange: (change: (library: Library) => Library) => void;
};

export function BookContainer({ id, library, onChange }: Props) {
  const book = useLoad(`book ${id}`, () => getBooks([id]))?.[0];
  const similar = useLoad(`similar ${id}`, () => getSimilar(id));
  const status = findEntry(library, id)?.status;

  if (!book || !similar) return null;

  return (
    <BookPage
      {...bookView(book)}
      shelfLabel={status ? statusLabels[status] : "Add to library"}
      statuses={(Object.keys(statusLabels) as Status[]).map((option) => ({
        label: statusLabels[option],
        selected: option === status,
        onSelect: () => onChange((l) => setStatus(l, { bookId: id, status: option })),
      }))}
      onRemove={status && (() => onChange((l) => removeBook(l, { bookId: id })))}
      similar={similar.map(coverView)}
    />
  );
}
