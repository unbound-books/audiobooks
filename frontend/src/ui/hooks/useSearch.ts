import { useEffect, useState } from "react";
import { addPage, startResults, type Found } from "@/core/search";
import { searchBooks } from "@/io/catalog";

/** The results so far, and how to get the next page of them. */
export function useSearch(query: string, genre: string) {
  const key = `${query}|${genre}`;
  // the old results stay up while the next search is on its way
  const [search, setSearch] = useState<{ key: string; found: Found }>();

  useEffect(() => {
    let outdated = false;
    searchBooks(query, genre, 1).then((result) => {
      if (!outdated) setSearch({ key, found: startResults(result) });
    });
    return () => {
      outdated = true;
    };
  }, [key]);

  const loadMore = () => {
    if (search?.key !== key) return;
    const page = search.found.pages + 1;

    searchBooks(query, genre, page).then(({ books }) =>
      setSearch((current) =>
        current?.key === key ? { key, found: addPage(current.found, { page, books }) } : current,
      ),
    );
  };

  return [search?.found, loadMore] as const;
}
