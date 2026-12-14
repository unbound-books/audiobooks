// Stands in for unbound-books and for the mirror it links to.
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = Number(process.env.PORT ?? 8100);
// a file takes CHUNKS * PAUSE to arrive, long enough to watch and to reload halfway
const CHUNKS = 50;
const PAUSE = 100;
/** its download link leads nowhere */
const BROKEN_BOOK = 11;

const chunk = Buffer.from("It was a dark and stormy night.\n".repeat(100));

async function sendFile(response) {
  response.writeHead(200, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": chunk.length * CHUNKS,
  });
  for (let i = 0; i < CHUNKS && !response.destroyed; i++) {
    response.write(chunk);
    await sleep(PAUSE);
  }
  response.end();
}

createServer((request, response) => {
  const [, resource, name] = request.url.split("/");

  if (resource === "health") return response.end("ok");
  if (resource === "books") {
    const link = `http://127.0.0.1:${PORT}/files/${name}.txt`;
    response.writeHead(200, { "Content-Type": "application/json" });
    return response.end(JSON.stringify({ download_links: { txt: link } }));
  }
  if (resource === "files" && name !== `${BROKEN_BOOK}.txt`) return sendFile(response);

  response.writeHead(404).end();
}).listen(PORT, "127.0.0.1");
