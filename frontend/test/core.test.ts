import { expect, test } from "vitest";
import { removeBook, setStatus, updateProgress } from "../src/core/library";
import { advance, initPlayer } from "../src/core/player";
import { links, parseRoute } from "../src/core/route";

test("keeps the latest book first, and its progress when shelved again", () => {
  let library = updateProgress({ entries: [] }, { bookId: 1, progress: 0.4 });
  library = setStatus(library, { bookId: 2, status: "want" });
  library = setStatus(library, { bookId: 1, status: "want" });

  expect(library.entries).toEqual([
    { bookId: 1, status: "want", progress: 0.4 },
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
