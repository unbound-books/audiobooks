import { useEffect, useRef, useState } from "react";
import { openReader, type Listeners, type Reader } from "@/io/reader";

/** Opens the book in the element `host` is put on. Nothing is known until `reader` is, and it is null when we don't have the book. */
export function useReader(bookId: number, listeners: Listeners) {
  const host = useRef<HTMLDivElement>(null);
  const [reader, setReader] = useState<Reader | null>();
  // the reader lives longer than any one render, but must call what is current
  const latest = useRef(listeners);
  latest.current = listeners;

  useEffect(() => {
    let opened: Reader | undefined;
    let closed = false;

    openReader(host.current!, bookId, {
      onLoad: (opening) => latest.current.onLoad(opening),
      onPlace: (place) => latest.current.onPlace(place),
      onTurn: (sentence) => latest.current.onTurn(sentence),
      onPick: (sentence) => latest.current.onPick(sentence),
    }).then((found) => {
      if (closed) found?.destroy();
      else {
        opened = found ?? undefined;
        setReader(found);
      }
    });

    return () => {
      closed = true;
      opened?.destroy();
    };
  }, [bookId]);

  return { host, reader };
}
