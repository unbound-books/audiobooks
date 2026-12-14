import { useEffect } from "react";
import { onArrowKeys, onSearchShortcut, scrollToTop } from "@/io/page";

export function useSearchShortcut(listener: () => void) {
  useEffect(() => onSearchShortcut(listener), []);
}

export function useScrollToTop(page: string) {
  useEffect(() => scrollToTop(), [page]);
}

export function useArrowKeys(onLeft: () => void, onRight: () => void) {
  // subscribed anew each time, to always call the latest functions
  useEffect(() => onArrowKeys(onLeft, onRight));
}
