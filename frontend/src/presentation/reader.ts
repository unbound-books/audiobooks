import type { Chapter } from "../core/book";

/** how much larger than usual the text can be made */
export const textScales = [0.9, 1, 1.15, 1.35];

export function chapterViews(chapters: Chapter[], current: string | undefined, onSelect: (href: string) => void) {
  return chapters.map(({ title, href, depth }, index) => ({
    key: index,
    label: title,
    depth,
    active: href === current,
    onSelect: () => onSelect(href),
  }));
}

export function placeLabel(position: number): string {
  return `${Math.round(position * 100)}% of book`;
}

export function pagesLeftLabel(left: number): string {
  if (left <= 0) return "Last page of chapter";
  return left === 1 ? "1 page left" : `${left} pages left`;
}
