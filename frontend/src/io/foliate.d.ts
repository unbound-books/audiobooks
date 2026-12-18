// the parts of foliate-js that we use

declare module "foliate-js/view.js" {
  import type { Book } from "foliate-js/epub.js";
  import type { Overlayer } from "foliate-js/overlayer.js";

  export type Renderer = HTMLElement & {
    page: number;
    pages: number;
    atStart: boolean;
    atEnd: boolean;
    goTo(target: { index: number; anchor?: (doc: Document) => number | Range }): Promise<void>;
    next(): Promise<void>;
    prev(): Promise<void>;
    nextSection(): Promise<void>;
    scrollToAnchor(anchor: Range): Promise<void>;
    setStyles(css: string): void;
    getContents(): { index: number; doc: Document; overlayer?: Overlayer }[];
  };

  export type RelocateDetail = {
    reason?: string;
    range?: Range;
    tocItem?: { href: string };
  };

  export type View = HTMLElement & {
    renderer: Renderer;
    open(book: Book): Promise<void>;
    goTo(target: number | string): Promise<void>;
    close(): void;
  };
}

declare module "foliate-js/epub.js" {
  export type TocItem = { label: string; href: string; subitems?: TocItem[] };

  export type Section = {
    id: string;
    size: number;
    linear?: string;
  };

  export type Book = {
    sections: Section[];
    toc?: TocItem[];
  };

  export class EPUB {
    constructor(loader: {
      loadText: (name: string) => Promise<string | null>;
      loadBlob: (name: string) => Promise<Blob | null>;
      getSize: (name: string) => number;
    });
    init(): Promise<Book>;
  }
}

declare module "foliate-js/overlayer.js" {
  export class Overlayer {
    add(key: string, range: Range, draw: unknown, options?: { color?: string }): void;
    remove(key: string): void;
    static highlight: unknown;
  }
}
