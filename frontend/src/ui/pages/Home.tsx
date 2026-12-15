import type { ComponentProps } from "react";
import { BookOpen, Headphones } from "lucide-react";
import { Badge } from "@/ui/shadcn/badge";
import { Button } from "@/ui/shadcn/button";
import { Progress } from "@/ui/shadcn/progress";
import { BookCover } from "../BookCover";
import { BookShelf } from "../BookShelf";
import { Glow } from "../Glow";
import { BookActions, type BookActionsProps } from "../BookActions";
import type { CoverLinkProps } from "../CoverLink";
import { GenreTiles } from "./GenreTiles";

type Props = {
  hero: {
    genres: string[];
    cover: CoverLinkProps;
    synopsis: string;
    download: BookActionsProps["download"];
    readHref: string;
    listenHref: string;
  };
  continuing: {
    cover: CoverLinkProps;
    percent: number;
    downloaded: boolean;
    readHref: string;
    listenHref: string;
  }[];
  shelves: ComponentProps<typeof BookShelf>[];
  ranked: { rank: number; cover: CoverLinkProps; detail: string }[];
  tiles: ComponentProps<typeof GenreTiles>["tiles"];
};

const heading = "mb-4 text-xl font-semibold tracking-tight";

export function Home({ hero, continuing, shelves, ranked, tiles }: Props) {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Glow background={hero.cover.background} />
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-6 py-12 text-center md:flex-row md:gap-14 md:text-left">
          <a href={hero.cover.href} className="shrink-0 md:-rotate-3">
            <BookCover {...hero.cover} size="large" />
          </a>
          <div className="max-w-xl">
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              {hero.genres.map((genre) => (
                <Badge key={genre} variant="outline" className="border-white/20 bg-white/5 px-3 py-1">
                  {genre}
                </Badge>
              ))}
            </div>
            <h1 className="mt-5 font-serif text-4xl leading-[1.05] font-medium tracking-tight text-balance md:text-6xl">
              {hero.cover.title}
            </h1>
            <p className="mt-3 text-lg text-foreground/80">{hero.cover.author}</p>
            <p className="mt-4 line-clamp-3 leading-relaxed text-muted-foreground">{hero.synopsis}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <BookActions download={hero.download} readHref={hero.readHref} listenHref={hero.listenHref} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-6 pt-6">
        {continuing.length > 0 && (
          <section>
            <h2 className={heading}>Jump back in</h2>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {continuing.map(({ cover, percent, downloaded, readHref, listenHref }) => (
                <li key={cover.id} className="flex items-center gap-4 rounded-2xl border bg-card p-4">
                  <a href={cover.href}>
                    <BookCover {...cover} size="small" />
                  </a>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{cover.title}</p>
                    <p className="truncate text-sm text-muted-foreground">{cover.author}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <Progress value={percent} className="h-1.5" />
                      <span className="text-xs text-muted-foreground tabular-nums">{percent}%</span>
                    </div>
                  </div>
                  {downloaded && (
                    <div className="flex flex-col gap-1.5">
                      <Button asChild size="icon" variant="secondary" className="size-8 rounded-full">
                        <a href={readHref} aria-label={`Read ${cover.title}`}>
                          <BookOpen />
                        </a>
                      </Button>
                      <Button asChild size="icon" className="size-8 rounded-full">
                        <a href={listenHref} aria-label={`Listen to ${cover.title}`}>
                          <Headphones />
                        </a>
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {shelves.slice(0, 2).map((shelf) => (
          <BookShelf key={shelf.title} {...shelf} />
        ))}

        <section>
          <h2 className={heading}>Most popular</h2>
          <ol className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2 xl:grid-cols-3">
            {ranked.map(({ rank, cover, detail }) => (
              <li key={cover.id}>
                <a href={cover.href} className="flex items-center gap-4 rounded-xl p-2 hover:bg-white/5">
                  <span className="w-7 text-center font-serif text-3xl text-muted-foreground/60">{rank}</span>
                  <BookCover {...cover} size="small" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{cover.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">{cover.author}</span>
                    <span className="block text-xs wrap-break-word text-muted-foreground/70">{detail}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        {shelves.slice(2).map((shelf) => (
          <BookShelf key={shelf.title} {...shelf} />
        ))}

        <section>
          <h2 className={heading}>Browse by genre</h2>
          <GenreTiles tiles={tiles} />
        </section>
      </div>
    </>
  );
}
