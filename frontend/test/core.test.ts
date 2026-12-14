import { expect, test } from "vitest";
import { putEntry, removeBook } from "../src/core/library";
import { advance, initPlayer } from "../src/core/player";
import { links, parseRoute } from "../src/core/route";

test("keeps one entry per book, the latest saved first", () => {
  let library = putEntry({ entries: [] }, { bookId: 1, status: "reading", progress: 0.4 });
  library = putEntry(library, { bookId: 2, status: "want", progress: 0 });
  library = putEntry(library, { bookId: 1, status: "finished", progress: 1 });

  expect(library.entries).toEqual([
    { bookId: 1, status: "finished", progress: 1 },
    { bookId: 2, status: "want", progress: 0 },
  ]);
  expect(removeBook(library, { bookId: 1 }).entries).toHaveLength(1);
});

test("resumes where we were and stops after the last sentence", () => {
  const player = initPlayer({ total: 4, progress: 0.5, playing: true });

  expect(player.index).toBe(2);
  expect(advance(advance(player))).toMatchObject({ index: 3, playing: false });
});

test("reads back the links it makes", () => {
  expect(parseRoute(links.listen(84))).toEqual({ page: "read", id: 84, listen: true });
  expect(parseRoute(links.search("war & peace", "Novels"))).toEqual({
    page: "search",
    query: "war & peace",
    genre: "Novels",
  });
  expect(parseRoute("#/nowhere")).toEqual({ page: "home" });
});
