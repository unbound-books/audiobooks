import { links } from "@/core/route";
import { loadGenres, loadShelves } from "@/io/catalog";
import { goTo } from "@/io/location";
import { useDownloads } from "./hooks/useDownloads";
import { useLibrary } from "./hooks/useLibrary";
import { useScrollToTop } from "./hooks/usePage";
import { useLoad } from "./hooks/useLoad";
import { useRoute } from "./hooks/useRoute";
import { BookContainer } from "./containers/BookContainer";
import { HomeContainer } from "./containers/HomeContainer";
import { LibraryContainer } from "./containers/LibraryContainer";
import { ReaderContainer } from "./containers/ReaderContainer";
import { SearchContainer } from "./containers/SearchContainer";
import { Shell } from "./Shell";

export function App() {
  const route = useRoute();
  const [library, actions] = useLibrary();
  const [downloads, download] = useDownloads();
  const shelves = useLoad("shelves", loadShelves) ?? [];
  const genreNames = useLoad("genres", loadGenres) ?? [];
  const page = `${route.page}/${"id" in route ? route.id : ""}`;

  useScrollToTop(page);

  if (!library) return null;

  if (route.page === "read") {
    return <ReaderContainer key={route.id} {...route} library={library} actions={actions} />;
  }

  const nav = [
    { label: "Home", icon: "home" as const, href: links.home, active: route.page === "home" },
    { label: "Discover", icon: "discover" as const, href: links.search(), active: route.page === "search" && !route.genre },
    { label: "My library", icon: "library" as const, href: links.library, active: route.page === "library" },
  ];
  const genres = genreNames.map((genre) => ({
    label: genre,
    href: links.search("", genre),
    active: route.page === "search" && route.genre === genre,
  }));

  const search = (query: string) => {
    const searching = route.page === "search";
    goTo(links.search(query, searching ? route.genre : ""), { replace: searching });
  };

  return (
    <Shell nav={nav} genres={genres} query={route.page === "search" ? route.query : ""} onSearch={search}>
      {route.page === "home" && <HomeContainer genres={genreNames} shelves={shelves} library={library} downloads={downloads} onDownload={download} />}
      {route.page === "search" && <SearchContainer {...route} genres={genreNames} downloads={downloads} />}
      {route.page === "library" && <LibraryContainer library={library} downloads={downloads} />}
      {route.page === "book" && (
        <BookContainer
          key={route.id}
          id={route.id}
          library={library}
          actions={actions}
          downloads={downloads}
          onDownload={download}
        />
      )}
    </Shell>
  );
}
