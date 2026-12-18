// A small EPUB: an uncompressed zip, which is all the format asks for.
import { crc32 } from "node:zlib";

// the first chapter takes several pages
const nights = Array.from({ length: 60 }, (_, i) => `Night ${i + 1} was dark and stormy. Nobody was about.`);

// a 1x1 picture, which is all a test needs of one
const PICTURE = { image: "figure.png" };
const FIGURE = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

const CHAPTERS = [
  ["One", nights],
  ["Two", ["The morning came at last. Everybody was about.", PICTURE]],
];

function zip(files) {
  const entries = [];
  const index = [];
  let offset = 0;

  for (const [name, content] of files) {
    const data = Buffer.from(content);
    const fields = [crc32(data), data.length, data.length];
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    fields.forEach((value, i) => local.writeUInt32LE(value, 14 + i * 4));
    local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 6);
    fields.forEach((value, i) => central.writeUInt32LE(value, 16 + i * 4));
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);

    entries.push(local, Buffer.from(name), data);
    index.push(central, Buffer.from(name));
    offset += local.length + name.length + data.length;
  }

  const directory = Buffer.concat(index);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...entries, directory, end]);
}

const list = (tag) => CHAPTERS.map((_, i) => tag(i)).join("");

export const EPUB = zip([
  // has to come first
  ["mimetype", "application/epub+zip"],
  [
    "META-INF/container.xml",
    '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
  ],
  [
    "content.opf",
    `<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Moby Dick</dc:title></metadata><manifest><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/><item id="figure" href="figure.png" media-type="image/png"/>${list(
      (i) => `<item id="c${i}" href="${i}.xhtml" media-type="application/xhtml+xml"/>`,
    )}</manifest><spine>${list((i) => `<itemref idref="c${i}"/>`)}</spine></package>`,
  ],
  [
    "toc.ncx",
    `<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap>${list(
      (i) => `<navPoint><navLabel><text>Chapter ${CHAPTERS[i][0]}</text></navLabel><content src="${i}.xhtml"/></navPoint>`,
    )}</navMap></ncx>`,
  ],
  ["figure.png", FIGURE],
  ...CHAPTERS.map(([name, paragraphs], i) => [
    `${i}.xhtml`,
    `<html xmlns="http://www.w3.org/1999/xhtml"><body><h2>Chapter ${name}</h2>${paragraphs.map((item) => (item === PICTURE ? `<img src="${item.image}"/>` : `<p>${item}</p>`)).join("")}</body></html>`,
  ]),
]);
