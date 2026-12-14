import type { Entry, Library, Status } from "../core/library";

type EntryResponse = { book_id: number; status: Status; progress: number };

function toEntry({ book_id, status, progress }: EntryResponse): Entry {
  return { bookId: book_id, status, progress };
}

export async function loadLibrary(): Promise<Library> {
  const response = await fetch("/api/shelves");
  if (!response.ok) throw new Error(`Couldn't load the shelves: ${response.status}`);

  const entries: EntryResponse[] = await response.json();
  return { entries: entries.map(toEntry) };
}

let last: Promise<unknown> = Promise.resolve();

/** One at a time, so that the server gets the changes in the order they were made. */
function send(method: "PUT" | "DELETE", path: string, body?: object): Promise<Response> {
  const sent = last.then(async () => {
    const response = await fetch(`/api/shelves/${path}`, {
      method,
      headers: body && { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
      // so that leaving the page doesn't cancel it
      keepalive: true,
    });
    if (!response.ok) throw new Error(`Couldn't save the shelves: ${response.status}`);
    return response;
  });
  // a failure is for the caller to handle, and doesn't hold up the next change
  last = sent.catch(() => {});
  return sent;
}

/** Gives the entry as the server has it now. */
export async function saveStatus(bookId: number, status: Status): Promise<Entry> {
  const response = await send("PUT", `${bookId}/status`, { status });
  return toEntry(await response.json());
}

/** Gives the entry as the server has it now. */
export async function saveProgress(bookId: number, progress: number): Promise<Entry> {
  const response = await send("PUT", `${bookId}/progress`, { progress });
  return toEntry(await response.json());
}

export async function deleteFromShelves(bookId: number): Promise<void> {
  await send("DELETE", `${bookId}`);
}
