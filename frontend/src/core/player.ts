/** Where we are in a chapter, counted in sentences, and whether it is being read aloud. */
export type Player = {
  index: number;
  total: number;
  playing: boolean;
};

export function initPlayer(event: { total: number; index: number; playing: boolean }): Player {
  const player = { index: 0, total: event.total, playing: event.playing };

  return seek(player, { index: event.index });
}

export function seek(player: Player, event: { index: number }): Player {
  return { ...player, index: Math.min(Math.max(0, event.index), Math.max(0, player.total - 1)) };
}

export function togglePlay(player: Player): Player {
  return { ...player, playing: !player.playing };
}

export function pause(player: Player): Player {
  return { ...player, playing: false };
}

/** A sentence was read: go on to the next, or stop after the last one. */
export function advance(player: Player): Player {
  if (player.index >= player.total - 1) return { ...player, playing: false };
  return seek(player, { index: player.index + 1 });
}
