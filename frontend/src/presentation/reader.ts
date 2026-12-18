import type { Block } from "../core/book";

export type Sentence = { index: number; text: string };

export type ReaderBlock =
  | { kind: "paragraph"; sentences: Sentence[] }
  | { kind: "picture"; link: string };

/** Whether a break between two sentences is wrong: after "Mr.", or after the number of a chess move. */
function continues(before: string, after: string): boolean {
  const abbreviation = /\b(Mr|Mrs|Dr|St)\.\s*$/.test(before);
  const moveNumber = /\b\d{1,3}\.{1,3}\s*$/.test(before);
  const move = /^(Kt|[KQRBNP])\s*[-×xX]/.test(after);

  return abbreviation || (moveNumber && move);
}

/** Splits paragraphs into sentences, numbered across the whole text. */
export function toSentences(paragraphs: string[]): Sentence[][] {
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  let index = 0;

  return paragraphs.map((paragraph) => {
    const parts: string[] = [];
    for (const { segment } of segmenter.segment(paragraph)) {
      if (parts.length && continues(parts[parts.length - 1], segment)) {
        parts[parts.length - 1] += segment;
      } else {
        parts.push(segment);
      }
    }
    return parts.map((text) => ({ index: index++, text }));
  });
}

/** The blocks of a chapter, with its sentences numbered across the whole text. */
export function toReaderBlocks(blocks: Block[]): ReaderBlock[] {
  const texts = blocks.flatMap((block) => (block.type === "paragraph" ? [block.text] : []));
  const paragraphs = toSentences(texts);
  let next = 0;

  return blocks.map((block) =>
    block.type === "picture"
      ? { kind: "picture", link: block.link }
      : { kind: "paragraph", sentences: paragraphs[next++] },
  );
}

export function sentencesIn(blocks: ReaderBlock[]): Sentence[] {
  return blocks.flatMap((block) => (block.kind === "paragraph" ? block.sentences : []));
}

export function chapterViews(
  contents: { number: number; title: string }[],
  current: number,
  onSelect: (number: number) => void,
) {
  return contents.map(({ number, title }) => ({
    key: number,
    label: title,
    active: number === current,
    onSelect: () => onSelect(number),
  }));
}

export function placeLabel(position: number): string {
  return `${Math.round(position * 100)}% of book`;
}

export function pagesLeftLabel(left: number): string {
  if (left <= 0) return "Last page of chapter";
  return left === 1 ? "1 page left" : `${left} pages left`;
}
