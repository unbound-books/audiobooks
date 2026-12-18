import { useEffect, useRef, useState } from "react";
import { findEntry, type Library } from "@/core/library";
import { advance, initPlayer, pause, seek, togglePlay, type Player } from "@/core/player";
import { partAt, positionOf } from "@/core/position";
import { links } from "@/core/route";
import { getBooks } from "@/io/catalog";
import type { Place } from "@/io/reader";
import { shortTitle } from "@/presentation/books";
import { chapterViews, placeLabel, textScales } from "@/presentation/reader";
import type { LibraryActions } from "../hooks/useLibrary";
import { useLoad } from "../hooks/useLoad";
import { useNarration } from "../hooks/useNarration";
import { useReader } from "../hooks/useReader";
import { MissingBook } from "../pages/MissingBook";
import { Reader } from "../pages/Reader";

type Props = {
  id: number;
  listen: boolean;
  library: Library;
  actions: LibraryActions;
};

export function ReaderContainer(props: Props) {
  const book = useLoad(`book ${props.id}`, () => getBooks([props.id]))?.[0];

  if (!book) return null;
  return <Reading {...props} title={shortTitle(book.title)} />;
}

/** The sentences of the part of the book that is open. */
type Section = { number: number; texts: string[] };

function Reading({ id, listen, library, actions, title }: Props & { title: string }) {
  const [section, setSection] = useState<Section>();
  const [player, setPlayer] = useState<Player>(() => initPlayer({ total: 0, index: 0, playing: listen }));
  const [place, setPlace] = useState<Place>();
  const [rate, setRate] = useState(1);
  const [size, setSize] = useState(1);
  // the reader tells us things one after the other, faster than we are drawn again
  const latest = useRef({ section, player, place });
  // the place we left off at is not ours to save, as just looking changes nothing
  const returned = useRef(false);

  const texts = section?.texts ?? [];
  const lengths = texts.map((text) => text.length);

  const open = (next: Section, first: number) => {
    latest.current.section = next;
    setSection(next);
    update(initPlayer({ total: next.texts.length, index: first, playing: latest.current.player.playing }));
    if (returned.current) read(next, first);
  };
  const update = (next: Player) => {
    latest.current.player = next;
    setPlayer(next);
  };
  const read = ({ number, texts: sentences }: Section, index: number) => {
    const within = positionOf(sentences.map((sentence) => sentence.length), index);
    actions.readTo(id, positionOf(reader?.sizes ?? [], number, within));
  };
  const move = (next: Player) => {
    const { section: here, player: before } = latest.current;
    update(next);
    if (here && next.index !== before.index) read(here, next.index);
  };
  const moveTo = (index: number) => move(seek(latest.current.player, { index }));

  const { host, reader } = useReader(id, {
    onLoad: ({ section: number, sentences, sentence }) => {
      open({ number, texts: sentences }, sentence ?? 0);
      // there is nothing to listen to in a part without text
      if (!sentences.length && latest.current.player.playing) reader?.nextSection();
    },
    onPlace: (next) => {
      latest.current.place = next;
      setPlace(next);
    },
    onTurn: moveTo,
    onPick: moveTo,
  });

  useEffect(() => {
    if (!reader) return;
    const { index, within } = partAt(reader.sizes, findEntry(library, id)?.progress ?? 0);
    reader
      .goToSection(index, (sentences) => partAt(sentences.map((sentence) => sentence.length), within).index)
      .then(() => (returned.current = true));
  }, [reader]);

  useEffect(() => reader?.mark(texts.length ? player.index : undefined), [reader, section, player.index]);
  useEffect(() => reader?.setTextSize(textScales[size]), [reader, size]);

  useNarration(
    player.index,
    texts[player.index],
    texts[player.index + 1],
    player.playing,
    rate,
    () => {
      const { player: now, place: here } = latest.current;
      // listening carries on into the next part of the book
      if (now.index === now.total - 1 && here && !here.atEnd) reader?.nextSection();
      else move(advance(now));
    },
    () => update(pause(latest.current.player)),
  );

  if (reader === null) return <MissingBook backHref={links.book(id)} />;

  const position = section && reader ? positionOf(reader.sizes, section.number, positionOf(lengths, player.index)) : 0;
  const chapters = reader?.chapters ?? [];

  return (
    <Reader
      header={{
        title,
        heading: chapters.find((chapter) => chapter.href === place?.chapter)?.title ?? "",
        backHref: links.book(id),
        chapters: chapterViews(chapters, place?.chapter, (href) => reader?.goToChapter(href)),
        onSmaller: () => setSize((current) => Math.max(0, current - 1)),
        onLarger: () => setSize((current) => Math.min(textScales.length - 1, current + 1)),
      }}
      book={{
        host,
        atStart: place?.atStart ?? true,
        atEnd: place?.atEnd ?? true,
        onTurn: (direction) => reader?.turn(direction),
      }}
      player={{
        place: placeLabel(position),
        pagesLeft: place?.pagesLeft,
        current: player.index,
        total: player.total,
        playing: player.playing,
        rate,
        onSeek: moveTo,
        onToggle: () => update(togglePlay(latest.current.player)),
        onRate: setRate,
      }}
    />
  );
}
