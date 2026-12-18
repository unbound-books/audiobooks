import { expect, test } from "vitest";
import { authorLine, blurb, coverBackground, shortTitle } from "../src/presentation/books";
import { sentencesIn, toReaderBlocks, toSentences } from "../src/presentation/reader";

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

test("numbers sentences across paragraphs, keeping titles whole", () => {
  const sentences = toSentences(["Mr. Bennet waited. He sat.", "Then he left."]);

  expect(sentences.map((p) => p.map((s) => s.index))).toEqual([[0, 1], [2]]);
  expect(sentences[0][0].text).toBe("Mr. Bennet waited. ");
});

test("keeps pictures where they are and numbers only the sentences", () => {
  const blocks = toReaderBlocks([
    { type: "paragraph", text: "See this. Then that." },
    { type: "picture", link: "/api/books/1/pictures/1" },
    { type: "paragraph", text: "Now." },
  ]);

  expect(blocks.map((block) => block.kind)).toEqual(["paragraph", "picture", "paragraph"]);
  expect(sentencesIn(blocks).map((sentence) => sentence.index)).toEqual([0, 1, 2]);
});

test("keeps a chess move with its number, and ends a sentence after a year", () => {
  const [moves, year] = toSentences([
    "On the other hand, if 2... K - B 5 instead, then also 3 R - R 5. If now 3... K - Kt 5, there follows 4 K - Q 3.",
    "It was printed in 1921. K - K 2 follows. Black wins.",
  ]).map((paragraph) => paragraph.map((sentence) => sentence.text));

  expect(moves).toEqual([
    "On the other hand, if 2... K - B 5 instead, then also 3 R - R 5. ",
    "If now 3... K - Kt 5, there follows 4 K - Q 3.",
  ]);
  expect(year).toEqual(["It was printed in 1921. ", "K - K 2 follows. ", "Black wins."]);
});
