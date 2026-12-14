import { useEffect, useRef, useState } from "react";
import { pageShowing } from "@/core/pages";
import { afterNextPaint } from "@/io/page";
import { watchPages, type Layout } from "@/io/pages";

/** Which screen of a text is showing, following the current sentence. */
export function usePages(current: number, textSize: number) {
  const box = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout>();
  const [page, setPage] = useState(0);
  // turning is only animated once we're where we left off
  const [settled, setSettled] = useState(false);

  useEffect(() => watchPages(box.current!, setLayout), [textSize]);

  // after a new layout, go to wherever the current sentence has ended up
  useEffect(() => {
    if (!layout) return;
    setPage(layout.sentences[current]?.from ?? 0);
    return afterNextPaint(() => setSettled(true));
  }, [layout]);

  useEffect(() => {
    if (layout) setPage((shown) => pageShowing(layout.sentences[current], shown));
  }, [current]);

  return { box, layout, page, setPage, settled };
}
