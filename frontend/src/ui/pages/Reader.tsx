import { AArrowDown, AArrowUp, ArrowLeft, List, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/ui/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/shadcn/dropdown-menu";
import { Slider } from "@/ui/shadcn/slider";
import { useFollow } from "../hooks/usePage";

type Props = {
  title: string;
  backHref: string;
  heading: string;
  chapters: { key: number; label: string; active: boolean; onSelect: () => void }[];
  paragraphs: { index: number; text: string }[][];
  previous?: { label: string; onSelect: () => void };
  next?: { label: string; onSelect: () => void };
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

const sizes = ["text-base", "text-lg", "text-xl", "text-2xl"];

export function Reader(props: Props) {
  const { current, total, playing, size, onSeek, onSize, previous, next } = props;

  useFollow(`s${current}`, playing, current === 0);

  return (
    <div className="min-h-screen pb-36">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-xl">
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

      <article className={cn("mx-auto max-w-2xl space-y-6 px-6 pt-12 font-serif leading-[1.8] text-foreground/85", sizes[size])}>
        <h1 className="pb-4 text-center text-3xl leading-tight font-medium tracking-tight text-balance text-foreground">
          {props.heading}
        </h1>
        {props.paragraphs.map((sentences) => (
          <p key={sentences[0]?.index} className="whitespace-pre-line">
            {sentences.map(({ index, text }) => (
              <span
                key={index}
                id={`s${index}`}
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
        ))}
        <nav className="flex justify-between gap-3 pt-10 font-sans">
          {previous ? (
            <Button variant="ghost" className="min-w-0 rounded-full" onClick={previous.onSelect}>
              <span className="truncate">← {previous.label}</span>
            </Button>
          ) : (
            <span />
          )}
          {next && (
            <Button variant="secondary" className="min-w-0 rounded-full" onClick={next.onSelect}>
              <span className="truncate">Next: {next.label} →</span>
            </Button>
          )}
        </nav>
      </article>

      {total > 0 && (
        <footer className="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-2xl rounded-2xl border bg-card/90 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <Slider
            aria-label="Position"
            value={[current]}
            max={total - 1}
            onValueChange={([index]) => onSeek(index)}
          />
          <div className="mt-3 grid grid-cols-3 items-center">
            <span className="text-xs text-muted-foreground tabular-nums">
              {props.place}
            </span>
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
