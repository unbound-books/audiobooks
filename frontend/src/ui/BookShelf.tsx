import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/ui/shadcn/carousel";
import { CoverLink, type CoverLinkProps } from "./CoverLink";

type Props = {
  title: string;
  href?: string;
  covers: CoverLinkProps[];
};

const arrow = "static translate-y-0 border-white/10 bg-white/5";

export function BookShelf({ title, href, covers }: Props) {
  return (
    <Carousel opts={{ align: "start", slidesToScroll: "auto" }} aria-label={title}>
      <div className="mb-2 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <div className="flex items-center gap-2">
          {href && (
            <a href={href} className="mr-2 text-sm text-muted-foreground hover:text-foreground">
              See all
            </a>
          )}
          <CarouselPrevious className={arrow} />
          <CarouselNext className={arrow} />
        </div>
      </div>
      {/* the padding leaves room for covers to lift on hover */}
      <CarouselContent className="-ml-5 py-3">
        {covers.map((cover) => (
          <CarouselItem key={cover.id} className="basis-auto pl-5">
            <CoverLink {...cover} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
