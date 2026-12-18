import type { Block } from "../core/book";

export type Contents = { number: number; title: string; length: number }[];

export type Chapter = { number: number; title: string; blocks: Block[] };

async function get(path: string): Promise<Response> {
  const response = await fetch(`/api/books/${path}`);
  if (!response.ok && response.status !== 404) {
    throw new Error(`Couldn't load the book: ${response.status}`);
  }
  return response;
}

/** Nothing when the book isn't downloaded. */
export async function loadContents(bookId: number): Promise<Contents | null> {
  const response = await get(`${bookId}/contents`);
  return response.ok ? response.json() : null;
}

export async function loadChapter(bookId: number, number: number): Promise<Chapter> {
  const response = await get(`${bookId}/chapters/${number}`);
  return response.json();
}
