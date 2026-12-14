import type { Download, Format } from "../core/downloads";

const RETRY_AFTER = 3000;

type BookResponse = { book_id: number; format: Format };

type EventResponse = BookResponse & {
  state: Download["state"];
  received: number;
  total: number | null;
};

async function loadKept(): Promise<{ bookId: number; format: Format }[]> {
  const response = await fetch("/api/library");
  if (!response.ok) throw new Error(`Couldn't load the library: ${response.status}`);

  const books: BookResponse[] = await response.json();
  return books.map(({ book_id, format }) => ({ bookId: book_id, format }));
}

export async function requestDownload(bookId: number, format: Format): Promise<void> {
  const response = await fetch(`/api/books/${bookId}/download`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ format }),
  });
  if (!response.ok) throw new Error(`Couldn't download book ${bookId}: ${response.status}`);
}

function toDownload({ book_id, format, state, received, total }: EventResponse): Download {
  return { bookId: book_id, format, state, received, total };
}

type Handlers = {
  /** on every connection, before the server tells what is under way */
  onConnect: () => void;
  onKept: (books: { bookId: number; format: Format }[]) => void;
  onDownload: (download: Download) => void;
};

/** Follows the server's downloads until the returned function is called. */
export function followDownloads({ onConnect, onKept, onDownload }: Handlers): () => void {
  let source: EventSource;
  let retry: number | undefined;

  const loadLibrary = () => loadKept().then(onKept);

  const connect = () => {
    // through a proxy the stream may only open with its first news, so don't wait for that
    loadLibrary();
    source = new EventSource("/api/downloads");
    source.onopen = () => {
      onConnect();
      // and again, for what finished while we were disconnected
      loadLibrary();
    };
    source.onmessage = (message) => onDownload(toDownload(JSON.parse(message.data)));
    source.onerror = () => {
      // the browser only retries by itself when the connection drops, not on an error status
      if (source.readyState === EventSource.CLOSED) retry = window.setTimeout(connect, RETRY_AFTER);
    };
  };
  connect();

  return () => {
    window.clearTimeout(retry);
    source.close();
  };
}
