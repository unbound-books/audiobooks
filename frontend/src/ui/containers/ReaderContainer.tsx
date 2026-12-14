import { useEffect, useState } from "react";
import { findEntry, updateProgress, type Library } from "@/core/library";
import { advance, initPlayer, seek, setRate, togglePlay, type Player } from "@/core/player";
import { links } from "@/core/route";
import { getBooks, getSample } from "@/io/catalog";
import { authorLine, shortTitle } from "@/presentation/books";
import { toSentences, type Sentence } from "@/presentation/reader";
import { useLoad } from "../hooks/useLoad";
import { useNarration } from "../hooks/useNarration";
import { Reader } from "../pages/Reader";

type Props = {
  id: number;
  listen: boolean;
  library: Library;
  onChange: (change: (library: Library) => Library) => void;
};

export function ReaderContainer(props: Props) {
  const book = useLoad(`book ${props.id}`, () => getBooks([props.id]))?.[0];
  const sample = useLoad(`sample ${props.id}`, () => getSample(props.id));

  if (!book || !sample) return null;

  return (
    <Reading
      {...props}
      title={shortTitle(book.title)}
      author={authorLine(book.authors)}
      paragraphs={toSentences(sample)}
    />
  );
}

function Reading({
  id,
  listen,
  library,
  onChange,
  ...text
}: Props & { title: string; author: string; paragraphs: Sentence[][] }) {
  const sentences = text.paragraphs.flat();
  const [player, setPlayer] = useState<Player>(() =>
    initPlayer({
      total: sentences.length,
      progress: findEntry(library, id)?.progress ?? 0,
      playing: listen && sentences.length > 0,
    }),
  );

  useNarration(sentences[player.index]?.text, player.playing, player.rate, () => setPlayer(advance));

  // remember the place once we move, so that just looking changes nothing
  const [start] = useState(player.index);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (moved || player.index !== start) {
      setMoved(true);
      onChange((l) => updateProgress(l, { bookId: id, progress: player.index / player.total }));
    }
  }, [player.index]);

  return (
    <Reader
      {...text}
      backHref={links.book(id)}
      current={player.index}
      total={player.total}
      playing={player.playing}
      rate={player.rate}
      onSeek={(index) => setPlayer((p) => seek(p, { index }))}
      onToggle={() => setPlayer(togglePlay)}
      onRate={(rate) => setPlayer((p) => setRate(p, { rate }))}
    />
  );
}
