import type { Library } from "../core/library";

const KEY = "unbound.library";

// something to show on a first visit
const EXAMPLE: Library = {
  entries: [
    { bookId: 1342, status: "reading", progress: 0.34 },
    { bookId: 84, status: "reading", progress: 0.6 },
    { bookId: 345, status: "reading", progress: 0.12 },
    { bookId: 2554, status: "want", progress: 0 },
    { bookId: 1184, status: "want", progress: 0 },
    { bookId: 11, status: "finished", progress: 1 },
  ],
};

export function loadLibrary(): Library {
  const saved = localStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : EXAMPLE;
}

export function saveLibrary(library: Library): void {
  localStorage.setItem(KEY, JSON.stringify(library));
}
