// positions in a text made of parts, be it chapters or sentences, given their lengths

function sum(lengths: number[]): number {
  return lengths.reduce((total, length) => total + length, 0);
}

/** How far into the whole text a place in one of its parts is, from 0 to 1. */
export function positionOf(lengths: number[], index: number, within = 0): number {
  const before = sum(lengths.slice(0, index));

  return (before + within * (lengths[index] ?? 0)) / sum(lengths) || 0;
}

/** The part a position falls in, and how far into it, from 0 to 1. */
export function partAt(lengths: number[], position: number): { index: number; within: number } {
  const target = position * sum(lengths);
  let before = 0;

  for (const [index, length] of lengths.entries()) {
    // half a character of slack, for positions that don't divide evenly
    if (target + 0.5 < before + length || index === lengths.length - 1) {
      return { index, within: length ? Math.max(0, target - before) / length : 0 };
    }
    before += length;
  }
  return { index: 0, within: 0 };
}
