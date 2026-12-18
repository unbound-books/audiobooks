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

  const sentences: Span[] = [];
  const pictures: number[] = [];
  // a picture belongs to the sentence after it, which starts on its page
  let waiting: number | undefined;

  for (const block of content.children) {
    if (block.hasAttribute("data-picture")) {
      pictures.push(pageAt(block.getBoundingClientRect()));
      waiting ??= pictures[pictures.length - 1];
      continue;
    }
    for (const element of block.querySelectorAll("[data-sentence]")) {
      const lines = element.getClientRects();
      sentences.push({ from: waiting ?? pageAt(lines[0]), to: pageAt(lines[lines.length - 1]) });
      waiting = undefined;
    }
  }

  const last = Math.max(0, ...sentences.map((span) => span.to), ...pictures);
  return { count: last + 1, sentences, pitch };
}

/** Tells the layout now and whenever it changes, until the returned function is called. */
export function watchPages(box: HTMLElement, onLayout: (layout: Layout) => void): () => void {
  const update = () => onLayout(measure(box));
  const observer = new ResizeObserver(update);
  observer.observe(box);
  // text moves once its font arrives
  document.fonts.addEventListener("loadingdone", update);
  // pictures move the text once they have loaded, and load doesn't bubble
  box.addEventListener("load", update, true);

  return () => {
    observer.disconnect();
    document.fonts.removeEventListener("loadingdone", update);
    box.removeEventListener("load", update, true);
  };
}
