import { Compass, Headphones, Home, Library, Search } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { cn } from "cn";
import { Input } from "@/ui/shadcn/input";
import { useSearchShortcut } from "./hooks/usePage";

type Link = { label: string; href: string; active: boolean };

type Props = {
  nav: (Link & { icon: "home" | "discover" | "library" })[];
  genres: Link[];
  query: string;
  onSearch: (query: string) => void;
  children: ReactNode;
};

const icons = { home: Home, discover: Compass, library: Library };

export function Shell({ nav, genres, query, onSearch, children }: Props) {
  const search = useRef<HTMLInputElement>(null);

  useSearchShortcut(() => search.current?.focus());

  const item = (active: boolean) =>
    cn(
      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
      active ? "bg-white/10 font-medium" : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
    );

  return (
    <div className="lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col overflow-y-auto border-r bg-card/40 p-4 lg:flex">
        <a href="#/" className="mb-6 flex items-center gap-2.5 px-2">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Headphones className="size-4" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">unbound</span>
        </a>
        <nav className="space-y-1">
          {nav.map(({ label, href, active, icon }) => {
            const Icon = icons[icon];
            return (
              <a key={label} href={href} className={item(active)}>
                <Icon className="size-4" /> {label}
              </a>
            );
          })}
        </nav>
        <p className="mt-8 mb-2 px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Genres
        </p>
        <nav className="space-y-0.5">
          {genres.map(({ label, href, active }) => (
            <a key={label} href={href} className={item(active)}>
              {label}
            </a>
          ))}
        </nav>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/70 px-6 backdrop-blur-xl">
        <div className="relative w-full max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={search}
            type="search"
            value={query}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search by title, author or subject"
            aria-label="Search books"
            className="h-10 rounded-full bg-white/5 pr-14 pl-10"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border px-1.5 text-[11px] text-muted-foreground">
            ⌘K
          </kbd>
        </div>
        <nav className="ml-auto flex gap-1 lg:hidden">
          {nav.map(({ label, href, active, icon }) => {
            const Icon = icons[icon];
            return (
              <a key={label} href={href} aria-label={label} className={item(active)}>
                <Icon className="size-4" />
              </a>
            );
          })}
        </nav>
      </header>

      <main className="pb-24">{children}</main>
    </div>
  );
}
