// Stands in for unbound-books and for the mirror it links to.
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { EPUB } from "./fake-epub.mjs";

const PORT = Number(process.env.PORT ?? 8100);
// a file takes CHUNKS * PAUSE to arrive, long enough to watch and to reload halfway
const CHUNKS = 50;
const PAUSE = 100;
/** its download link leads nowhere */
const BROKEN_BOOK = 11;

const BOOKS = [
  book(1342, "Pride and Prejudice", "Austen, Jane", 500),
  book(84, "Frankenstein; or, The modern Prometheus", "Shelley, Mary Wollstonecraft", 400),
  book(2701, "Moby Dick; Or, The Whale", "Melville, Herman", 300),
  book(345, "Dracula", "Stoker, Bram", 200),
  book(BROKEN_BOOK, "Alice's Adventures in Wonderland", "Carroll, Lewis", 100),
  // more than a page holds
  ...Array.from({ length: 120 }, (_, n) => book(9000 + n, `Verse ${n + 1}`, "Poet, A", 1, "Poetry")),
];

function book(id, title, author, downloads, genre = "Novels") {
  return {
    id,
    title,
    authors: [{ name: author }],
    downloads,
    synopsis: `About ${title}.`,
    subjects: [],
    genres: [genre],
    download_links: { epub: `http://127.0.0.1:${PORT}/files/${id}.epub` },
  };
}

function search(params) {
  const words = (params.get("q") ?? "").toLowerCase();
  const genre = params.get("genre");
  const found = BOOKS.filter(
    (b) =>
      (!genre || b.genres.includes(genre)) &&
      `${b.title} ${b.authors[0].name}`.toLowerCase().includes(words),
  );
  const size = Number(params.get("page_size"));
  const start = (Number(params.get("page")) - 1) * size;
  return { results: found.slice(start, start + size), total: found.length };
}

function sendJson(response, body) {
  if (!body) return response.writeHead(404).end();
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

async function sendFile(response) {
  response.writeHead(200, {
    "Content-Type": "application/epub+zip",
    "Content-Length": EPUB.length,
  });
  const size = Math.ceil(EPUB.length / CHUNKS);
  for (let at = 0; at < EPUB.length && !response.destroyed; at += size) {
    response.write(EPUB.subarray(at, at + size));
    await sleep(PAUSE);
  }
  response.end();
}

createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  const [, resource, name] = url.pathname.split("/");

  if (resource === "health") return response.end("ok");
  if (resource === "books" && !name) return sendJson(response, search(url.searchParams));
  if (resource === "books") return sendJson(response, BOOKS.find((b) => b.id === Number(name)));
  if (resource === "files" && name !== `${BROKEN_BOOK}.epub`) return sendFile(response);

  response.writeHead(404).end();
}).listen(PORT, "127.0.0.1");
