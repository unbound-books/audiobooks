import { AArrowDown, AArrowUp, ArrowLeft, List } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/ui/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/shadcn/dropdown-menu";

export type ReaderHeaderProps = {
  title: string;
  heading: string;
  backHref: string;
  chapters: { key: number; label: string; depth: number; active: boolean; onSelect: () => void }[];
  onSmaller: () => void;
  onLarger: () => void;
};

export function ReaderHeader(props: ReaderHeaderProps) {
  return (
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
          {props.chapters.map(({ key, label, depth, active, onSelect }) => (
            <DropdownMenuItem key={key} onSelect={onSelect} className={cn(active && "bg-primary/25")}>
              <span className="truncate" style={{ paddingLeft: `${depth}rem` }}>{label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button size="icon" variant="ghost" aria-label="Smaller text" onClick={props.onSmaller}>
        <AArrowDown />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Larger text" onClick={props.onLarger}>
        <AArrowUp />
      </Button>
    </header>
  );
}
