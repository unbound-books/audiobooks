import { useState } from "react";
import { AArrowDown, AArrowUp, ArrowLeft, Pause, Play, SkipBack, SkipForward } from "lucide-react";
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
  author: string;
  backHref: string;
  paragraphs: { index: number; text: string }[][];
  current: number;
  total: number;
  playing: boolean;
  rate: number;
  onSeek: (index: number) => void;
  onToggle: () => void;
  onRate: (rate: number) => void;
};

const sizes = ["text-base", "text-lg", "text-xl", "text-2xl"];

export function Reader(props: Props) {
  const { current, total, playing, onSeek } = props;
  const [size, setSize] = useState(1);

  useFollow(`s${current}`, playing);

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
          <p className="truncate text-xs text-muted-foreground">{props.author}</p>
        </div>
        <Button size="icon" variant="ghost" aria-label="Smaller text" onClick={() => setSize(Math.max(0, size - 1))}>
          <AArrowDown />
        </Button>
        <Button size="icon" variant="ghost" aria-label="Larger text" onClick={() => setSize(Math.min(sizes.length - 1, size + 1))}>
          <AArrowUp />
        </Button>
      </header>

      <article className={cn("mx-auto max-w-2xl space-y-6 px-6 pt-12 font-serif leading-[1.8] text-foreground/85", sizes[size])}>
        {props.paragraphs.length === 0 && (
          <p className="text-center text-muted-foreground">
            This mock has no text for this book. Try Pride and Prejudice or Dracula.
          </p>
        )}
        {props.paragraphs.map((sentences) => (
          <p key={sentences[0]?.index}>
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
              Sentence {current + 1} of {total}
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
