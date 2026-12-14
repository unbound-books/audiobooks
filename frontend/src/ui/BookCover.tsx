import { cn } from "cn";
import { ProgressRing } from "./ProgressRing";

type Props = {
  title: string;
  author: string;
  background: string;
  size?: "small" | "normal" | "large";
  downloading?: { percent: number | null };
};

export function BookCover({ title, author, background, size = "normal", downloading }: Props) {
  const large = size === "large";

  if (size === "small") {
    return (
      <div
        aria-hidden
        style={{ background }}
        className="cover relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-md ring-1 ring-white/15 ring-inset"
      >
        {downloading && <ProgressRing {...downloading} small />}
      </div>
    );
  }

  return (
    <article
      title={title}
      style={{ background }}
      className={cn(
        "cover relative flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-lg text-left text-white ring-1 ring-white/15 ring-inset",
        large
          ? "w-56 p-5 shadow-2xl shadow-black/60"
          : "w-44 p-4 shadow-lg shadow-black/40 transition duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl hover:brightness-110",
      )}
    >
      <p
        className={cn(
          "relative line-clamp-3 font-medium tracking-[0.16em] uppercase opacity-80",
          large ? "text-[11px]" : "text-[10px]",
        )}
      >
        {author}
      </p>
      <h3
        className={cn(
          "relative line-clamp-5 font-serif font-medium tracking-tight wrap-anywhere",
          large ? "text-[28px]/[1.08]" : "text-[22px]/[1.1]",
        )}
      >
        {title}
      </h3>
      {downloading && <ProgressRing {...downloading} />}
    </article>
  );
}
