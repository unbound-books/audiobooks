/** Where we are in a text, counted in sentences, and whether it is being read aloud. */
export type Player = {
  index: number;
  total: number;
  playing: boolean;
  rate: number;
};

export function initPlayer(event: { total: number; progress: number; playing: boolean }): Player {
  const player = { index: 0, total: event.total, playing: event.playing, rate: 1 };

  return seek(player, { index: Math.round(event.progress * event.total) });
}

export function seek(player: Player, event: { index: number }): Player {
  return { ...player, index: Math.min(Math.max(0, event.index), Math.max(0, player.total - 1)) };
}

export function togglePlay(player: Player): Player {
  return { ...player, playing: !player.playing };
}

/** A sentence was read: go on to the next, or stop after the last one. */
export function advance(player: Player): Player {
  if (player.index >= player.total - 1) return { ...player, playing: false };
  return seek(player, { index: player.index + 1 });
}

export function setRate(player: Player, event: { rate: number }): Player {
  return { ...player, rate: event.rate };
}
