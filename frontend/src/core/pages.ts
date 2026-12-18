/** The pages a sentence starts and ends on. */
export type Span = { from: number; to: number };

/** The first sentence to start on a page, if any does. */
export function sentenceOn(spans: Span[], page: number): number | undefined {
  const index = spans.findIndex((span) => span.from === page);

  return index < 0 ? undefined : index;
}

/** The page that shows what `page` showed before the text was laid out again. */
export function pageAfterReflow(before: Span[], page: number, after: Span[]): number {
  const starting = before.findIndex((span) => span.from === page);
  // without a sentence starting on it, a page shows the end of one that started earlier
  const index = starting >= 0 ? starting : before.findLastIndex((span) => span.from < page);

  return after[Math.max(0, index)]?.from ?? 0;
}

/** Stays on the page while the sentence shows on it, and turns to it otherwise. */
export function pageShowing(span: Span | undefined, page: number): number {
  if (!span || (page >= span.from && page <= span.to)) return page;
  return span.from;
}
