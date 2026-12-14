import { Button } from "@/ui/shadcn/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/shadcn/tabs";
import { CoverGrid } from "../CoverGrid";
import type { CoverLinkProps } from "../CoverLink";

type Props = {
  shelves: { status: string; label: string; covers: CoverLinkProps[] }[];
};

export function LibraryPage({ shelves }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-8">
      <h1 className="mb-6 font-serif text-4xl font-medium tracking-tight">My library</h1>
      <Tabs defaultValue={shelves[0]?.status}>
        <TabsList>
          {shelves.map(({ status, label, covers }) => (
            <TabsTrigger key={status} value={status} className="px-4">
              {label} <span className="text-muted-foreground">{covers.length}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {shelves.map(({ status, covers }) => (
          <TabsContent key={status} value={status} className="pt-8">
            {covers.length > 0 ? (
              <CoverGrid covers={covers} />
            ) : (
              <div className="rounded-2xl border border-dashed py-16 text-center">
                <p className="mb-4 text-muted-foreground">Nothing here yet.</p>
                <Button asChild className="rounded-full">
                  <a href="#/search">Find a book</a>
                </Button>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
