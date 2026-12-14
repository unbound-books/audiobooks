import { useEffect, useState } from "react";
import {
  failDownload,
  forgetUnderWay,
  keepBooks,
  noDownloads,
  startDownload,
  trackDownload,
  type Format,
} from "@/core/downloads";
import { followDownloads, requestDownload } from "@/io/downloads";

export function useDownloads() {
  const [downloads, setDownloads] = useState(noDownloads);

  useEffect(
    () =>
      followDownloads({
        onConnect: () => setDownloads(forgetUnderWay),
        onKept: (books) => setDownloads((d) => keepBooks(d, { books })),
        onDownload: (event) => setDownloads((d) => trackDownload(d, event)),
      }),
    [],
  );

  const download = (bookId: number, format: Format) => {
    setDownloads((d) => startDownload(d, { bookId, format }));
    requestDownload(bookId, format).catch(() =>
      setDownloads((d) => failDownload(d, { bookId, format })),
    );
  };

  return [downloads, download] as const;
}
