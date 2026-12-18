import { EPUB, type TocItem } from "foliate-js/epub.js";
import { Overlayer } from "foliate-js/overlayer.js";
import type { RelocateDetail, View } from "foliate-js/view.js";
import "foliate-js/view.js";
import type { Chapter } from "../core/book";
import { readSentences, type Sentence } from "./sentences";

// the mirror's pages that show one picture alone, with a link back to the text
const PICTURE_PAGE = /\.wrap-\d+\.html\.xhtml$/;
const HIGHLIGHT = "narrated";
const WIDE = "(min-width: 768px)";

export type Place = {
  /** the entry of the contents we are in */
  chapter?: string;
  pagesLeft: number;
  atStart: boolean;
  atEnd: boolean;
};

export type Listeners = {
  /** a part of the book was opened, and these are its sentences, with the one it was opened at if we said which */
  onLoad: (opened: { section: number; sentences: string[]; sentence?: number }) => void;
  onPlace: (place: Place) => void;
  /** the page showing no longer has the sentence we were at, and this is the first one it has */
  onTurn: (sentence: number) => void;
  onPick: (sentence: number) => void;
};

export type Reader = {
  chapters: Chapter[];
  /** how big each part of the book is, which tells how far into the book we are */
  sizes: number[];
  /** `startAt` tells which of the section's sentences to open it at, given what they say. */
  goToSection: (section: number, startAt?: (sentences: string[]) => number) => Promise<void>;
  goToChapter: (href: string) => Promise<void>;
  turn: (direction: 1 | -1) => Promise<void>;
  nextSection: () => Promise<void>;
  /** Marks the sentence being read and brings it into view. */
  mark: (sentence: number | undefined) => void;
  /** `scale` is how much larger than usual the text is. */
  setTextSize: (scale: number) => void;
  destroy: () => void;
};

/** Nothing when we don't have the book. */
export async function openReader(host: HTMLElement, bookId: number, on: Listeners): Promise<Reader | null> {
  const base = `/api/books/${bookId}/files`;
  const listing = await fetch(base);
  if (listing.status === 404) return null;
  if (!listing.ok) throw new Error(`Couldn't load the book: ${listing.status}`);
  const sizes: Record<string, number> = await listing.json();

  const fetchFile = async (name: string) => {
    // the reader asks for files that books mostly don't have, and each one is an error in the console
    if (!(name in sizes)) return null;
    const response = await fetch(`${base}/${name.split("/").map(encodeURIComponent).join("/")}`);
    return response.ok ? response : null;
  };
  const book = await new EPUB({
    loadText: async (name) => (await fetchFile(name))?.text() ?? null,
    loadBlob: async (name) => (await fetchFile(name))?.blob() ?? null,
    getSize: (name) => sizes[name] ?? 0,
  }).init();

  for (const section of book.sections) {
    if (PICTURE_PAGE.test(section.id)) section.linear = "no";
  }

  const view = document.createElement("foliate-view") as View;
  view.style.cssText = "display:block;height:100%;width:100%";
  host.append(view);
  await view.open(book);

  const { renderer } = view;
  renderer.setAttribute("gap", "5%");
  renderer.setAttribute("margin", "0");
  renderer.setAttribute("max-inline-size", "100vw");
  renderer.setAttribute("animated", "");
  const columns = matchMedia(WIDE);
  const setColumns = () => renderer.setAttribute("max-column-count", columns.matches ? "2" : "1");
  setColumns();
  columns.addEventListener("change", setColumns);

  let sentences: Sentence[] = [];
  let visible: Range | undefined;
  let marked: number | undefined;
  // set while the page is still being brought to the sentence a section was opened at
  let arriving = false;
  let startAt: ((texts: string[]) => number) | undefined;
  let scale = 1;
  let shown = false;

  const touches = (range: Range) =>
    !!visible &&
    range.compareBoundaryPoints(Range.START_TO_END, visible) >= 0 &&
    range.compareBoundaryPoints(Range.END_TO_START, visible) <= 0;

  const applyStyle = () => {
    const size = Math.min(Math.max(18, innerWidth / 100), 25) * scale;
    const { color, colorScheme: scheme } = getComputedStyle(host);
    renderer.setStyles(`
      html { font-size: ${size}px !important; color-scheme: ${scheme}; background: transparent !important; }
      body { color: ${color} !important; background: transparent !important; line-height: 1.8; }
      a { color: inherit; }
    `);
  };
  addEventListener("resize", applyStyle);

  view.addEventListener("load", (event) => {
    const { doc, index } = (event as CustomEvent<{ doc: Document; index: number }>).detail;
    sentences = readSentences(doc);
    doc.addEventListener("click", (click) => pick(doc, click));
    // keys pressed inside the book's frame would never reach the page
    doc.addEventListener("keydown", ({ key, metaKey, ctrlKey }) =>
      window.dispatchEvent(new KeyboardEvent("keydown", { key, metaKey, ctrlKey })),
    );

    const texts = sentences.map((sentence) => sentence.text);
    marked = texts.length ? startAt?.(texts) : undefined;
    arriving = marked !== undefined;
    startAt = undefined;
    shown = true;
    on.onLoad({ section: index, sentences: texts, sentence: marked });
  });

  const pick = (doc: Document, click: MouseEvent) => {
    if ((click.target as Element).closest("a") || !doc.getSelection()?.isCollapsed) return;
    const at = caretAt(doc, click.clientX, click.clientY);
    if (!at) return;
    const index = sentences.findIndex((sentence) => sentence.range.isPointInRange(at.node, at.offset));
    if (index >= 0) on.onPick(index);
  };

  view.addEventListener("relocate", (event) => {
    const { range, tocItem } = (event as CustomEvent<RelocateDetail>).detail;
    visible = range;
    // the first and the last of its pages are blank
    const left = Math.max(0, renderer.pages - 2 - renderer.page);
    on.onPlace({ chapter: tocItem?.href, pagesLeft: left, atStart: renderer.atStart, atEnd: renderer.atEnd });

    const here = marked === undefined ? undefined : sentences[marked];
    const onIt = !!here && touches(here.range);
    // the page shows where it started before it moves to the sentence
    if (onIt) arriving = false;
    // moving to the sentence we are at is not a turn
    if (!range || onIt || arriving) return;
    const first = sentences.findIndex((sentence) => range.comparePoint(sentence.range.startContainer, sentence.range.startOffset) === 0);
    if (first >= 0) on.onTurn(first);
  });

  return {
    chapters: flatten(book.toc ?? []),
    sizes: book.sections.map((section) => (section.linear === "no" ? 0 : section.size)),
    goToSection(section, start) {
      startAt = start;
      return renderer.goTo({
        index: section,
        // the sentences are read once the section is open, which is before this is asked
        anchor: () => (marked === undefined ? 0 : (sentences[marked]?.range ?? 0)),
      });
    },
    goToChapter: (href) => view.goTo(href),
    turn: (direction) => (direction > 0 ? renderer.next() : renderer.prev()),
    nextSection: () => renderer.nextSection(),
    mark(sentence) {
      marked = sentence;
      const overlayer = renderer.getContents()[0]?.overlayer;
      overlayer?.remove(HIGHLIGHT);
      const range = sentence === undefined ? undefined : sentences[sentence]?.range;
      if (!range) return;

      overlayer?.add(HIGHLIGHT, range, Overlayer.highlight, {
        color: getComputedStyle(host).getPropertyValue("--primary"),
      });
      if (!touches(range)) renderer.scrollToAnchor(range);
    },
    setTextSize(next) {
      scale = next;
      applyStyle();
    },
    destroy() {
      columns.removeEventListener("change", setColumns);
      removeEventListener("resize", applyStyle);
      // closing a book that has not shown anything yet has nothing to close
      if (shown) view.close();
      view.remove();
    },
  };
}

function flatten(items: TocItem[], depth = 0): Chapter[] {
  return items.flatMap((item) => [
    { title: item.label.trim(), href: item.href, depth },
    ...flatten(item.subitems ?? [], depth + 1),
  ]);
}

function caretAt(doc: Document, x: number, y: number): { node: Node; offset: number } | undefined {
  const position = doc.caretPositionFromPoint?.(x, y);
  if (position) return { node: position.offsetNode, offset: position.offset };

  const range = doc.caretRangeFromPoint?.(x, y);
  return range ? { node: range.startContainer, offset: range.startOffset } : undefined;
}
