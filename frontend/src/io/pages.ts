import type { Span } from "../core/pages";

export type Layout = {
  /** how many screens of text there are */
  count: number;
  sentences: Span[];
  /** how far apart one screen is from the next, in pixels */
  pitch: number;
};

/** The text flows in columns inside its first child, a screenful at a time. */
function measure(box: HTMLElement): Layout {
  const content = box.firstElementChild as HTMLElement;
  const pitch = box.clientWidth + parseFloat(getComputedStyle(content).columnGap);
  const origin = content.getBoundingClientRect().left;
  const pageAt = (rect: DOMRect) => Math.floor((rect.left - origin + 1) / pitch);

  const sentences = Array.from(content.querySelectorAll("[data-sentence]"), (element) => {
    const lines = element.getClientRects();
    return { from: pageAt(lines[0]), to: pageAt(lines[lines.length - 1]) };
  });

  return { count: Math.max(1, ...sentences.map((span) => span.to + 1)), sentences, pitch };
}

/** Tells the layout now and whenever it changes, until the returned function is called. */
export function watchPages(box: HTMLElement, onLayout: (layout: Layout) => void): () => void {
  const update = () => onLayout(measure(box));
  const observer = new ResizeObserver(update);
  observer.observe(box);
  // text moves once its font arrives
  document.fonts.addEventListener("loadingdone", update);

  return () => {
    observer.disconnect();
    document.fonts.removeEventListener("loadingdone", update);
  };
}
