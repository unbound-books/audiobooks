import { AArrowDown, AArrowUp, ArrowLeft, ChevronLeft, ChevronRight, List, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { cn } from "cn";
import { useRef } from "react";
import { sentenceOn } from "@/core/pages";
import { pagesLeftLabel, type ReaderBlock } from "@/presentation/reader";
import { Button } from "@/ui/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/shadcn/dropdown-menu";
import { Slider } from "@/ui/shadcn/slider";
import { useArrowKeys } from "../hooks/usePage";
import { usePages } from "../hooks/usePages";

type Props = {
  title: string;
  backHref: string;
  heading: string;
  chapters: { key: number; label: string; active: boolean; onSelect: () => void }[];
  blocks: ReaderBlock[];
  onPreviousChapter?: () => void;
  onNextChapter?: () => void;
  place: string;
  current: number;
  total: number;
  playing: boolean;
  rate: number;
  size: number;
  onSize: (size: number) => void;
  onSeek: (index: number) => void;
  onToggle: () => void;
  onRate: (rate: number) => void;
};

// text grows with the screen, so that wide columns don't get overlong lines
const textSize = "clamp(1.125rem, 1vw, 1.5625rem)";
/** how much smaller or larger than that the reader may ask for */
const sizes = [0.9, 1, 1.15, 1.35];

/** how far a finger has to travel to turn the page */
const SWIPE = 50;

export function Reader(props: Props) {
  const { current, total, playing, size, onSeek, onSize } = props;
  const { box, layout, page, setPage, settled } = usePages(current, size);
  const touched = useRef(0);
  const count = layout?.count ?? 1;

  // turning past either end of a chapter goes on to the one next to it
  const turn = (to: number) => {
    if (!layout) return;
    if (to < 0) return props.onPreviousChapter?.();
    if (to >= count) return props.onNextChapter?.();

    setPage(to);
    const sentence = sentenceOn(layout.sentences, to);
    if (sentence !== undefined) onSeek(sentence);
  };
  const back = () => turn(page - 1);
  const forward = () => turn(page + 1);

  useArrowKeys(back, forward);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b px-4">
        <Button asChild size="icon" variant="ghost">
          <a href={props.backHref} aria-label="Back to the book">
            <ArrowLeft />
          </a>
        </Button>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-medium">{props.title}</p>
          <p className="truncate text-xs text-muted-foreground">{props.heading}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" aria-label="Chapters">
              <List />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-96 w-72">
            {props.chapters.map(({ key, label, active, onSelect }) => (
              <DropdownMenuItem key={key} onSelect={onSelect} className={cn(active && "bg-primary/25")}>
                <span className="truncate">{label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button size="icon" variant="ghost" aria-label="Smaller text" onClick={() => onSize(Math.max(0, size - 1))}>
          <AArrowDown />
        </Button>
        <Button size="icon" variant="ghost" aria-label="Larger text" onClick={() => onSize(Math.min(sizes.length - 1, size + 1))}>
          <AArrowUp />
        </Button>
      </header>

      <main className="flex min-h-0 w-full flex-1 items-center justify-center gap-2 px-6 pt-8 md:px-2">
        <Button
          size="icon"
          variant="ghost"
          className="hidden rounded-full md:inline-flex"
          aria-label="Previous page"
          disabled={page === 0 && !props.onPreviousChapter}
          onClick={back}
        >
          <ChevronLeft />
        </Button>
        <div
          ref={box}
          className="h-full min-w-0 flex-1 touch-pan-y overflow-clip md:w-[70vw] md:flex-none"
          onPointerDown={(event) => (touched.current = event.clientX)}
          onPointerUp={(event) => {
            const moved = event.clientX - touched.current;
            if (event.pointerType !== "mouse" && Math.abs(moved) > SWIPE) turn(page + (moved < 0 ? 1 : -1));
          }}
        >
          <article
            className={cn(
              "h-full columns-1 gap-16 font-serif leading-[1.8] text-foreground/85 [column-fill:auto] md:columns-2 md:gap-[5vw]",
              !layout && "invisible",
              settled && "transition-transform duration-300 ease-out",
            )}
            style={{
              fontSize: `calc(${textSize} * ${sizes[size]})`,
              transform: `translateX(${-page * (layout?.pitch ?? 0)}px)`,
            }}
          >
            <h1 className="mb-[1.1em] break-inside-avoid text-center text-[1.65em] leading-tight font-medium tracking-tight text-balance text-foreground">
              {props.heading}
            </h1>
            {props.blocks.map((block) =>
              block.kind === "picture" ? (
                <img
                  key={block.link}
                  src={block.link}
                  alt=""
                  data-picture
                  className="mb-[1.3em] block max-h-full w-full break-inside-avoid object-contain"
                />
              ) : (
              <p key={block.sentences[0]?.index} className="mb-[1.3em] whitespace-pre-line">
                {block.sentences.map(({ index, text }) => (
                  <span
                    key={index}
                    data-sentence
                    onClick={() => onSeek(index)}
                    className={cn(
                      "cursor-pointer rounded transition-colors",
                      index === current ? "bg-primary/25 text-foreground" : "hover:bg-white/5",
                    )}
                  >
                    {text}
                  </span>
                ))}
              </p>
              ),
            )}
          </article>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="hidden rounded-full md:inline-flex"
          aria-label="Next page"
          disabled={page === count - 1 && !props.onNextChapter}
          onClick={forward}
        >
          <ChevronRight />
        </Button>
      </main>

      {total > 0 && (
        <footer className="m-4 w-[calc(100%-2rem)] max-w-2xl shrink-0 self-center rounded-2xl border bg-card p-4">
          <Slider
            aria-label="Position"
            value={[current]}
            max={total - 1}
            onValueChange={([index]) => onSeek(index)}
          />
          <div className="mt-3 grid grid-cols-3 items-center">
            <div className="text-xs text-muted-foreground tabular-nums">
              <p>{props.place}</p>
              {layout && <p>{pagesLeftLabel(count - 1 - page)}</p>}
            </div>
            <div className="flex items-center justify-center gap-3">
              <Button size="icon" variant="ghost" aria-label="Previous sentence" onClick={() => onSeek(current - 1)}>
                <SkipBack />
              </Button>
              <Button size="icon" className="size-12 rounded-full" aria-label={playing ? "Pause" : "Listen"} onClick={props.onToggle}>
                {playing ? <Pause /> : <Play />}
              </Button>
              <Button size="icon" variant="ghost" aria-label="Next sentence" onClick={() => onSeek(current + 1)}>
                <SkipForward />
              </Button>
            </div>
            <div className="justify-self-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">{props.rate}×</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <DropdownMenuItem key={rate} onSelect={() => props.onRate(rate)}>
                      {rate}×
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
