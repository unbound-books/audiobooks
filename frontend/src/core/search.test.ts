import { describe, expect, it } from "vitest";
import { addPage, startResults } from "./search";

const book = (id: number) => ({ id, title: `${id}`, authors: [], downloads: 0, genres: [] });
const first = startResults({ books: [book(1)], total: 3 });

describe("search results", () => {
  it("adds the next page after the ones there are", () => {
    const more = addPage(first, { page: 2, books: [book(2)] });

    expect(more.books).toEqual([book(1), book(2)]);
    expect(more.pages).toBe(2);
  });

  it("shows a page only once", () => {
    const next = { page: 2, books: [book(2)] };
    const twice = addPage(addPage(first, next), next);

    expect(twice.books).toEqual([book(1), book(2)]);
  });
});
