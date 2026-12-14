import { BookOpen, Headphones } from "lucide-react";
import { Button } from "@/ui/shadcn/button";

export function ReadActions({ readHref, listenHref }: { readHref: string; listenHref: string }) {
  return (
    <>
      <Button asChild size="lg" className="rounded-full px-6">
        <a href={readHref}>
          <BookOpen /> Read
        </a>
      </Button>
      <Button asChild size="lg" variant="secondary" className="rounded-full bg-white/10 px-6">
        <a href={listenHref}>
          <Headphones /> Listen
        </a>
      </Button>
    </>
  );
}
