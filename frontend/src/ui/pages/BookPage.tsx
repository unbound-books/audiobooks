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
import { DownloadMenu, type DownloadMenuProps } from "../DownloadMenu";
import { Glow } from "../Glow";
import { ReadActions } from "../ReadActions";

type Props = {
  title: string;
  genre: string;
  downloads: string;
  cover: CoverLinkProps;
  synopsis: string;
  subjects: { label: string; href: string }[];
  readHref: string;
  listenHref: string;
  shelfLabel: string;
  statuses: { label: string; selected: boolean; onSelect: () => void }[];
  onRemove?: () => void;
  download: DownloadMenuProps;
  similar: ComponentProps<typeof BookShelf>["covers"];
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
            <Badge variant="outline" className="border-white/20 bg-white/5 px-3 py-1">
              {props.genre}
            </Badge>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-medium tracking-tight text-balance md:text-5xl">
              {props.title}
            </h1>
            <p className="mt-3 text-lg text-foreground/80">{cover.author}</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Download className="size-3.5" /> {props.downloads} downloads
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ReadActions readHref={props.readHref} listenHref={props.listenHref} />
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
              <DownloadMenu {...props.download} />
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
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <BookShelf title="More like this" covers={props.similar} />
      </div>
    </>
  );
}
