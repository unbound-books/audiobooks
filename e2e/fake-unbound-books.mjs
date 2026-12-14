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
  const [, resource, name] = request.url.split("/");

  if (resource === "health") return response.end("ok");
  if (resource === "books") {
    const link = `http://127.0.0.1:${PORT}/files/${name}.epub`;
    response.writeHead(200, { "Content-Type": "application/json" });
    return response.end(JSON.stringify({ download_links: { epub: link } }));
  }
  if (resource === "files" && name !== `${BROKEN_BOOK}.epub`) return sendFile(response);

  response.writeHead(404).end();
}).listen(PORT, "127.0.0.1");
