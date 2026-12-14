import { useEffect, useRef } from "react";
import { onSearchShortcut, scrollToCentre, scrollToTop } from "@/io/page";

export function useSearchShortcut(listener: () => void) {
  useEffect(() => onSearchShortcut(listener), []);
}

export function useScrollToTop(page: string) {
  useEffect(() => scrollToTop(), [page]);
}

/** Keeps the element in the middle of the screen while following along. */
export function useFollow(elementId: string, following: boolean) {
  const arrived = useRef(false);

  useEffect(() => {
    // on arrival too, to open where we left off
    if (following || !arrived.current) scrollToCentre(elementId);
    arrived.current = true;
  }, [elementId, following]);
}
