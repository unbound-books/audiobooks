/** The pages a sentence starts and ends on. */
export type Span = { from: number; to: number };

/** The first sentence to start on a page, if any does. */
export function sentenceOn(spans: Span[], page: number): number | undefined {
  const index = spans.findIndex((span) => span.from === page);

  return index < 0 ? undefined : index;
}

/** Stays on the page while the sentence shows on it, and turns to it otherwise. */
export function pageShowing(span: Span | undefined, page: number): number {
  if (!span || (page >= span.from && page <= span.to)) return page;
  return span.from;
}
