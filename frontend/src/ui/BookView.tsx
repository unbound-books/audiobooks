import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RefObject } from "react";
import { Button } from "@/ui/shadcn/button";
import { useArrowKeys } from "./hooks/usePage";

export type BookViewProps = {
  /** where the book is shown */
  host: RefObject<HTMLDivElement | null>;
  atStart: boolean;
  atEnd: boolean;
  onTurn: (direction: 1 | -1) => void;
};

export function BookView({ host, atStart, atEnd, onTurn }: BookViewProps) {
  const back = () => onTurn(-1);
  const forward = () => onTurn(1);

  useArrowKeys(back, forward);

  return (
    <main className="flex min-h-0 w-full flex-1 items-center justify-center gap-2 px-6 pt-8 md:px-2">
      <Button
        size="icon"
        variant="ghost"
        className="hidden rounded-full md:inline-flex"
        aria-label="Previous page"
        disabled={atStart}
        onClick={back}
      >
        <ChevronLeft />
      </Button>
      <div ref={host} className="h-full min-w-0 flex-1 text-foreground/85 md:w-[70vw] md:flex-none" />
      <Button
        size="icon"
        variant="ghost"
        className="hidden rounded-full md:inline-flex"
        aria-label="Next page"
        disabled={atEnd}
        onClick={forward}
      >
        <ChevronRight />
      </Button>
    </main>
  );
}
