export type Sentence = { index: number; text: string };

/** Splits paragraphs into sentences, numbered across the whole text. */
export function toSentences(paragraphs: string[]): Sentence[][] {
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  let index = 0;

  return paragraphs.map((paragraph) => {
    const parts: string[] = [];
    for (const { segment } of segmenter.segment(paragraph)) {
      // "Mr." and friends don't end a sentence
      if (parts.length && /\b(Mr|Mrs|Dr|St)\.\s*$/.test(parts[parts.length - 1])) {
        parts[parts.length - 1] += segment;
      } else {
        parts.push(segment);
      }
    }
    return parts.map((text) => ({ index: index++, text }));
  });
}
