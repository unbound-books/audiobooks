import { Button } from "@/ui/shadcn/button";

export function MissingBook({ backHref }: { backHref: string }) {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="mb-4 text-muted-foreground">Download this book to read it.</p>
        <Button asChild className="rounded-full">
          <a href={backHref}>Go to the book</a>
        </Button>
      </div>
    </div>
  );
}
