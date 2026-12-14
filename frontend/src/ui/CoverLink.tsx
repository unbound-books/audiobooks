import type { ComponentProps } from "react";
import { BookCover } from "./BookCover";

export type CoverLinkProps = ComponentProps<typeof BookCover> & { id: number; href: string };

export function CoverLink({ id: _, href, ...cover }: CoverLinkProps) {
  return (
    <a href={href} className="block rounded-lg outline-offset-4">
      <BookCover {...cover} />
    </a>
  );
}
