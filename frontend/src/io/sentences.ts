import { splitSentences } from "../core/sentences";

export type Sentence = { text: string; range: Range };

// what the book shows but isn't read aloud: the mirror's licence and the page numbers of the printed book
const NOT_READ = ".pg-boilerplate, .pagenum, aside, script, style, svg, [hidden]";
// text is read a block at a time, so that a sentence never runs on into the next one
const BLOCKS =
  "address, article, blockquote, body, caption, dd, div, dl, dt, figcaption, figure, footer, header, " +
  "h1, h2, h3, h4, h5, h6, li, main, nav, ol, p, pre, section, table, tr, ul";

type Character = { node: Text; offset: number };

/** The sentences of a page, each with the place it has on it. */
export function readSentences(doc: Document): Sentence[] {
  const sentences: Sentence[] = [];
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);

  let block: Element | null = null;
  let cell: Element | null = null;
  let text = "";
  let characters: Character[] = [];
  // set when the text goes on after a space, a line break or another cell
  let gap = false;

  const finishBlock = () => {
    sentences.push(...splitBlock(doc, text, characters));
    text = "";
    characters = [];
    gap = false;
  };

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      if ((node as Element).localName === "br") gap = true;
      continue;
    }

    const parent = node.parentElement;
    if (!parent || parent.closest(NOT_READ)) continue;

    const owner = parent.closest(BLOCKS);
    if (owner !== block) {
      finishBlock();
      block = owner;
    }
    const inCell = parent.closest("td, th");
    if (inCell !== cell) {
      gap = true;
      cell = inCell;
    }

    const data = (node as Text).data;
    for (let offset = 0; offset < data.length; offset++) {
      if (/\s/.test(data[offset])) {
        gap = true;
        continue;
      }
      if (gap && text) {
        text += " ";
        characters.push({ node: node as Text, offset });
      }
      gap = false;
      text += data[offset];
      characters.push({ node: node as Text, offset });
    }
  }
  finishBlock();

  return sentences;
}

function splitBlock(doc: Document, text: string, characters: Character[]): Sentence[] {
  const sentences: Sentence[] = [];
  let start = 0;

  for (const part of splitSentences(text)) {
    const from = start + part.length - part.trimStart().length;
    const to = start + part.trimEnd().length;
    start += part.length;
    if (to <= from) continue;

    const range = doc.createRange();
    range.setStart(characters[from].node, characters[from].offset);
    range.setEnd(characters[to - 1].node, characters[to - 1].offset + 1);
    sentences.push({ text: text.slice(from, to), range });
  }
  return sentences;
}
