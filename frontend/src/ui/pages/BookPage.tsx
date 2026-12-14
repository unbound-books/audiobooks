import type { ComponentProps } from "react";
import { Bookmark, Check, ChevronDown, Download } from "lucide-react";
import { Badge } from "@/ui/shadcn/badge";
import { Button } from "@/ui/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/shadcn/dropdown-menu";
import { BookCover } from "../BookCover";
import { BookShelf } from "../BookShelf";
import type { CoverLinkProps } from "../CoverLink";
import { BookActions, type BookActionsProps } from "../BookActions";
import { Glow } from "../Glow";

type Props = {
  title: string;
  genres: string[];
  downloads: string;
  cover: CoverLinkProps;
  synopsis: string;
  subjects: { label: string; href: string }[];
  readHref: string;
  listenHref: string;
  download: BookActionsProps["download"];
  shelfLabel: string;
  statuses: { label: string; selected: boolean; onSelect: () => void }[];
  onRemove?: () => void;
  similar: ComponentProps<typeof BookShelf>[];
};

export function BookPage(props: Props) {
  const { cover, statuses, onRemove } = props;

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Glow background={cover.background} />
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 px-6 py-12 md:flex-row md:items-start md:gap-14">
          <div className="shrink-0">
            <BookCover {...cover} size="large" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              {props.genres.map((genre) => (
                <Badge key={genre} variant="outline" className="border-white/20 bg-white/5 px-3 py-1">
                  {genre}
                </Badge>
              ))}
            </div>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-medium tracking-tight text-balance md:text-5xl">
              {props.title}
            </h1>
            <p className="mt-3 text-lg text-foreground/80">{cover.author}</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Download className="size-3.5" /> {props.downloads} downloads
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <BookActions download={props.download} readHref={props.readHref} listenHref={props.listenHref} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="lg" variant="outline" className="rounded-full border-white/20 bg-transparent px-6">
                    <Bookmark /> {props.shelfLabel} <ChevronDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {statuses.map(({ label, selected, onSelect }) => (
                    <DropdownMenuItem key={label} onSelect={onSelect}>
                      {label} {selected && <Check className="ml-auto" />}
                    </DropdownMenuItem>
                  ))}
                  {onRemove && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={onRemove}>Remove from library</DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <p className="mt-8 leading-relaxed text-foreground/80">{props.synopsis}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {props.subjects.map(({ label, href }) => (
                <li key={label}>
                  <Badge asChild variant="secondary" className="bg-white/10 px-3 py-1">
                    <a href={href}>{label}</a>
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-14 px-6 pt-8">
        {props.similar.map((shelf) => (
          <BookShelf key={shelf.title} {...shelf} />
        ))}
      </div>
    </>
  );
}
