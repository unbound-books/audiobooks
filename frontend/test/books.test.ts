import { expect, test } from "vitest";
import { authorLine, blurb, coverBackground, shortTitle } from "../src/presentation/books";

test("puts first names first and leaves out the spelled out ones", () => {
  expect(authorLine(["Montgomery, L. M. (Lucy Maud)", "Various"])).toBe("L. M. Montgomery & Various");
});

test("gives each book its own colours, always the same", () => {
  expect(coverBackground(84)).toBe(coverBackground(84));
  expect(coverBackground(84)).not.toBe(coverBackground(85));
});

test("leaves subtitles off covers and the catalog's note off synopses", () => {
  expect(shortTitle("Frankenstein; or, The modern Prometheus")).toBe("Frankenstein");
  expect(blurb("A count. (This is an automatically generated summary.)")).toBe("A count.");
});
