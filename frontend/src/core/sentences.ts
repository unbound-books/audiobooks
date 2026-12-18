/** Splits a text into the sentences that are read one at a time, keeping every character. */
export function splitSentences(text: string): string[] {
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  const parts: string[] = [];

  for (const { segment } of segmenter.segment(text)) {
    // "Mr." and friends don't end a sentence
    if (parts.length && /\b(Mr|Mrs|Dr|St)\.\s*$/.test(parts[parts.length - 1])) {
      parts[parts.length - 1] += segment;
    } else {
      parts.push(segment);
    }
  }
  return parts;
}
