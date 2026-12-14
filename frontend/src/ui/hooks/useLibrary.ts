import { useEffect, useState } from "react";
import { putEntry, removeBook, type Entry, type Library, type Status } from "@/core/library";
import { deleteFromShelves, loadLibrary, saveProgress, saveStatus } from "@/io/shelves";

export type LibraryActions = {
  shelve: (bookId: number, status: Status) => void;
  unshelve: (bookId: number) => void;
  readTo: (bookId: number, progress: number) => void;
};

export function useLibrary() {
  // nothing to show until the server has told what is on the shelves
  const [library, setLibrary] = useState<Library>();

  useEffect(() => {
    loadLibrary().then(setLibrary);
  }, []);

  const change = (event: (library: Library) => Library) => setLibrary((l) => l && event(l));

  // the screen only shows what the server has saved
  const show = (saved: Promise<Entry>) =>
    saved.then((entry) => change((l) => putEntry(l, entry))).catch(console.error);

  const actions: LibraryActions = {
    shelve: (bookId, status) => {
      show(saveStatus(bookId, status));
    },
    unshelve: (bookId) => {
      deleteFromShelves(bookId)
        .then(() => change((l) => removeBook(l, { bookId })))
        .catch(console.error);
    },
    readTo: (bookId, progress) => {
      show(saveProgress(bookId, progress));
    },
  };

  return [library, actions] as const;
}
