import { useEffect, useState } from "react";
import {
  failDownload,
  forgetUnderWay,
  keepBooks,
  noDownloads,
  startDownload,
  trackDownload,
} from "@/core/downloads";
import { followDownloads, requestDownload } from "@/io/downloads";

export function useDownloads() {
  const [downloads, setDownloads] = useState(noDownloads);

  useEffect(
    () =>
      followDownloads({
        onConnect: () => setDownloads(forgetUnderWay),
        onKept: (bookIds) => setDownloads((d) => keepBooks(d, { bookIds })),
        onDownload: (event) => setDownloads((d) => trackDownload(d, event)),
      }),
    [],
  );

  const download = (bookId: number) => {
    setDownloads((d) => startDownload(d, { bookId }));
    requestDownload(bookId).catch(() => setDownloads((d) => failDownload(d, { bookId })));
  };

  return [downloads, download] as const;
}
