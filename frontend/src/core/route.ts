export type Route =
  | { page: "home" }
  | { page: "search"; query: string; genre: string }
  | { page: "library" }
  | { page: "book"; id: number }
  | { page: "read"; id: number; listen: boolean };

export function parseRoute(hash: string): Route {
  const [path, search = ""] = hash.replace(/^#\/?/, "").split("?");
  const [page, id] = path.split("/");
  const params = new URLSearchParams(search);

  if (page === "search") {
    return { page, query: params.get("q") ?? "", genre: params.get("genre") ?? "" };
  }
  if (page === "library") return { page };
  if (page === "book" && Number(id)) return { page, id: Number(id) };
  if (page === "read" && Number(id)) {
    return { page, id: Number(id), listen: params.has("listen") };
  }
  return { page: "home" };
}

export const links = {
  home: "#/",
  library: "#/library",
  book: (id: number) => `#/book/${id}`,
  read: (id: number) => `#/read/${id}`,
  listen: (id: number) => `#/read/${id}?listen`,
  search: (query = "", genre = "") => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (genre) params.set("genre", genre);
    return params.size ? `#/search?${params}` : "#/search";
  },
};
