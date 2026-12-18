import { expect, test } from "vitest";
import { putEntry, removeBook } from "../src/core/library";
import { advance, initPlayer } from "../src/core/player";
import { pageAfterReflow, pageShowing, sentenceOn } from "../src/core/pages";
import { partAt, positionOf } from "../src/core/position";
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
  const player = initPlayer({ total: 4, index: 2, playing: true });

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

test("finds the part it saved a position in", () => {
  const lengths = [7, 30, 13];

  for (const index of [0, 1, 2]) {
    expect(partAt(lengths, positionOf(lengths, index))).toMatchObject({ index });
  }
  expect(partAt(lengths, positionOf(lengths, 1, 0.5))).toEqual({ index: 1, within: 0.5 });
  expect(partAt(lengths, 1).index).toBe(2);
});

test("turns the page only when the sentence isn't on it", () => {
  const spans = [{ from: 0, to: 0 }, { from: 0, to: 1 }, { from: 1, to: 2 }];

  expect(pageShowing(spans[1], 1)).toBe(1);
  expect(pageShowing(spans[2], 0)).toBe(1);
  expect(sentenceOn(spans, 1)).toBe(2);
  expect(sentenceOn(spans, 2)).toBeUndefined();
});

test("goes to where the first sentence of the page is once the text is laid out again", () => {
  const before = [{ from: 0, to: 0 }, { from: 1, to: 2 }, { from: 2, to: 2 }];
  const after = [{ from: 0, to: 0 }, { from: 0, to: 0 }, { from: 3, to: 3 }];

  expect(pageAfterReflow(before, 1, after)).toBe(0);
  expect(pageAfterReflow(before, 2, after)).toBe(3);
});

test("a page with no sentence starting on it goes to the sentence that carries over", () => {
  expect(pageAfterReflow([{ from: 0, to: 2 }], 1, [{ from: 0, to: 1 }])).toBe(0);
});

test("an empty part has nothing in it", () => {
  expect(partAt([5, 0], 1)).toEqual({ index: 1, within: 0 });
});
