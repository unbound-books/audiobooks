import type { ComponentProps } from "react";
import { cn } from "cn";
import { Button } from "@/ui/shadcn/button";
import { CoverGrid } from "../CoverGrid";
import type { CoverLinkProps } from "../CoverLink";
import { GenreTiles } from "./GenreTiles";

type Props = {
  title: string;
  filters: { label: string; href: string; active: boolean }[];
  tiles: ComponentProps<typeof GenreTiles>["tiles"];
  covers: CoverLinkProps[];
  /** set while there are more to show */
  onLoadMore?: () => void;
};

export function SearchPage({ title, filters, tiles, covers, onLoadMore }: Props) {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 pt-8">
      <h1 className="font-serif text-4xl font-medium tracking-tight">{title}</h1>
      <nav className="flex flex-wrap gap-2">
        {filters.map(({ label, href, active }) => (
          <a
            key={label}
            href={href}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              active ? "border-transparent bg-foreground text-background" : "hover:bg-white/10",
            )}
          >
            {label}
          </a>
        ))}
      </nav>
      {tiles.length > 0 && <GenreTiles tiles={tiles} />}
      {covers.length > 0 ? (
        <CoverGrid covers={covers} />
      ) : (
        <p className="py-16 text-center text-muted-foreground">No books match. Try fewer words.</p>
      )}
      {onLoadMore && (
        <div className="flex justify-center pb-8">
          <Button size="lg" variant="secondary" className="rounded-full px-8" onClick={onLoadMore}>
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}
