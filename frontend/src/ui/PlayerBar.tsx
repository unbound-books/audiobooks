import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { pagesLeftLabel } from "@/presentation/reader";
import { Button } from "@/ui/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/shadcn/dropdown-menu";
import { Slider } from "@/ui/shadcn/slider";

export type PlayerBarProps = {
  place: string;
  pagesLeft: number | undefined;
  current: number;
  total: number;
  playing: boolean;
  rate: number;
  onSeek: (index: number) => void;
  onToggle: () => void;
  onRate: (rate: number) => void;
};

export function PlayerBar(props: PlayerBarProps) {
  const { current, total, playing, rate, onSeek } = props;
  if (total === 0) return null;

  return (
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
          {props.pagesLeft !== undefined && <p>{pagesLeftLabel(props.pagesLeft)}</p>}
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
              <Button variant="ghost" size="sm">{rate}×</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[0.75, 1, 1.25, 1.5, 2].map((choice) => (
                <DropdownMenuItem key={choice} onSelect={() => props.onRate(choice)}>
                  {choice}×
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </footer>
  );
}
