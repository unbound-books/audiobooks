import type { Downloads, Format } from "@/core/downloads";
import { findEntry, removeBook, setStatus, type Library, type Status } from "@/core/library";
import { getBooks, getSimilar } from "@/io/catalog";
import { bookView, coverViews } from "@/presentation/books";
import { downloadView } from "@/presentation/downloads";
import { statusLabels } from "@/presentation/library";
import { useLoad } from "../hooks/useLoad";
import { BookPage } from "../pages/BookPage";

type Props = {
  id: number;
  library: Library;
  onChange: (change: (library: Library) => Library) => void;
  downloads: Downloads;
  onDownload: (bookId: number, format: Format) => void;
};

export function BookContainer({ id, library, onChange, downloads, onDownload }: Props) {
  const book = useLoad(`book ${id}`, () => getBooks([id]))?.[0];
  const similar = useLoad(`similar ${id}`, () => getSimilar(id));
  const status = findEntry(library, id)?.status;

  if (!book || !similar) return null;

  const download = downloadView(downloads, id);

  return (
    <BookPage
      {...bookView(book, downloads)}
      shelfLabel={status ? statusLabels[status] : "Add to library"}
      statuses={(Object.keys(statusLabels) as Status[]).map((option) => ({
        label: statusLabels[option],
        selected: option === status,
        onSelect: () => onChange((l) => setStatus(l, { bookId: id, status: option })),
      }))}
      onRemove={status && (() => onChange((l) => removeBook(l, { bookId: id })))}
      download={{
        ...download,
        formats: download.formats.map((format) => ({
          ...format,
          onSelect: () => onDownload(id, format.format),
        })),
      }}
      similar={coverViews(similar, downloads)}
    />
  );
}
