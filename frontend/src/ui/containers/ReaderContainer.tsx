import { useEffect, useState } from "react";
import { findEntry, type Library } from "@/core/library";
import { advance, initPlayer, pause, seek, togglePlay, type Player } from "@/core/player";
import { partAt, positionOf } from "@/core/position";
import { links } from "@/core/route";
import { getBooks } from "@/io/catalog";
import { loadChapter, loadContents, type Chapter, type Contents } from "@/io/reading";
import { shortTitle } from "@/presentation/books";
import { chapterViews, placeLabel, sentencesIn, toReaderBlocks } from "@/presentation/reader";
import type { LibraryActions } from "../hooks/useLibrary";
import { useLoad } from "../hooks/useLoad";
import { useNarration } from "../hooks/useNarration";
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
  const contents = useLoad(`contents ${props.id}`, () => loadContents(props.id));

  if (!book || contents === undefined) return null;
  if (!contents?.length) return <MissingBook backHref={links.book(props.id)} />;

  return (
    <Reading {...props} title={shortTitle(book.title)} contents={contents} />
  );
}

type Text = { title: string; contents: Contents };

/** Where a chapter is opened at. */
type Start = {
  within: number;
  playing: boolean;
  /** when coming back into it from the next one */
  atEnd?: boolean;
  /** we turned to it, so it is our place now */
  moved?: boolean;
};

/** Which chapter is open, and what stays the same from one chapter to the next. */
function Reading({ id, listen, library, actions, contents, ...about }: Props & Text) {
  const lengths = contents.map((chapter) => chapter.length);
  const [place, setPlace] = useState<Start & { number: number }>(() => {
    const { index, within } = partAt(lengths, findEntry(library, id)?.progress ?? 0);
    return { number: index + 1, within, playing: listen };
  });
  const [rate, setRate] = useState(1);
  const [size, setSize] = useState(1);
  const chapter = useLoad(`chapter ${id} ${place.number}`, () => loadChapter(id, place.number));

  if (!chapter) return null;

  const open = (number: number, playing: boolean, atEnd = false) =>
    setPlace({ number, within: 0, playing, atEnd, moved: true });

  return (
    <ReadingChapter
      // each chapter has its own player
      key={chapter.number}
      {...about}
      backHref={links.book(id)}
      chapter={chapter}
      contents={contents}
      start={place}
      rate={rate}
      size={size}
      onRate={setRate}
      onSize={setSize}
      onOpen={open}
      onRead={(within) => actions.readTo(id, positionOf(lengths, chapter.number - 1, within))}
    />
  );
}

type ChapterProps = {
  title: string;
  backHref: string;
  chapter: Chapter;
  contents: Contents;
  start: Start;
  rate: number;
  size: number;
  onRate: (rate: number) => void;
  onSize: (size: number) => void;
  onOpen: (number: number, playing: boolean, atEnd?: boolean) => void;
  onRead: (within: number) => void;
};

function ReadingChapter({ chapter, contents, start, onOpen, onRead, ...view }: ChapterProps) {
  const blocks = toReaderBlocks(chapter.blocks);
  const sentences = sentencesIn(blocks);
  const lengths = sentences.map((sentence) => sentence.text.length);
  const [player, setPlayer] = useState<Player>(() =>
    initPlayer({
      total: sentences.length,
      index: start.atEnd ? sentences.length - 1 : partAt(lengths, start.within).index,
      playing: start.playing,
    }),
  );

  useEffect(() => {
    if (start.moved) onRead(positionOf(lengths, player.index));
  }, []);

  // the place is only saved once we move, so that just looking changes nothing
  const move = (next: Player) => {
    setPlayer(next);
    if (next.index !== player.index) onRead(positionOf(lengths, next.index));
  };

  const previous = contents.find((c) => c.number === chapter.number - 1);
  const next = contents.find((c) => c.number === chapter.number + 1);

  useNarration(
    player.index,
    sentences[player.index]?.text,
    sentences[player.index + 1]?.text,
    player.playing,
    view.rate,
    () => {
      // listening carries on into the next chapter
      if (next && player.index === player.total - 1) onOpen(next.number, true);
      else move(advance(player));
    },
    () => setPlayer(pause),
  );

  const position = positionOf(
    contents.map((c) => c.length),
    chapter.number - 1,
    positionOf(lengths, player.index),
  );
  const choose = (number: number) => {
    // the chapter we're in starts over, as there is nothing new to open
    if (number === chapter.number) move(seek(player, { index: 0 }));
    else onOpen(number, player.playing);
  };

  return (
    <Reader
      {...view}
      heading={chapter.title}
      chapters={chapterViews(contents, chapter.number, choose)}
      blocks={blocks}
      onPreviousChapter={previous && (() => onOpen(previous.number, player.playing, true))}
      onNextChapter={next && (() => onOpen(next.number, player.playing))}
      place={placeLabel(position)}
      current={player.index}
      total={player.total}
      playing={player.playing}
      onSeek={(index) => move(seek(player, { index }))}
      onToggle={() => setPlayer(togglePlay)}
    />
  );
}
