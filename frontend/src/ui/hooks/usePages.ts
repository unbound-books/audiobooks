import { useEffect, useRef, useState } from "react";
import { pageAfterReflow, pageShowing, type Span } from "@/core/pages";
import { afterNextPaint } from "@/io/page";
import { watchPages, type Layout } from "@/io/pages";

/** Which screen of a text is showing, following the current sentence. */
export function usePages(current: number, textSize: number) {
  const box = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout>();
  const [page, setPage] = useState(0);
  // turning is only animated once we're where we left off
  const [settled, setSettled] = useState(false);
  const shown = useRef(page);
  shown.current = page;
  const laidOut = useRef<Span[] | undefined>(undefined);

  useEffect(() => watchPages(box.current!, setLayout), [textSize]);

  // the first layout goes to the current sentence, and the next ones stay with what is showing
  useEffect(() => {
    if (!layout) return;
    const before = laidOut.current;
    laidOut.current = layout.sentences;
    setPage(before ? pageAfterReflow(before, shown.current, layout.sentences) : (layout.sentences[current]?.from ?? 0));
    return afterNextPaint(() => setSettled(true));
  }, [layout]);

  useEffect(() => {
    if (layout) setPage((shown) => pageShowing(layout.sentences[current], shown));
  }, [current]);

  return { box, layout, page, setPage, settled };
}
