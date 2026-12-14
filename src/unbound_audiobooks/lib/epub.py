"""Reads the text of an EPUB, split the way its table of contents has it."""

import io
import posixpath
import re
import zipfile
from dataclasses import dataclass, field
from urllib.parse import unquote
from xml.etree import ElementTree

HEADINGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
# elements that end the line of text before them
BLOCKS = HEADINGS | set(
    "address article aside blockquote body dd div dl dt figcaption figure footer "
    "header hr li main nav ol p pre section ul".split()
)
# nothing in these reads as running text
SKIPPED = {"table", "script", "style", "svg"}
NCX = "application/x-dtbncx+xml"


class EpubError(Exception):
    pass


@dataclass(frozen=True)
class Block:
    text: str
    heading: bool = False


@dataclass
class Section:
    title: str
    blocks: list[Block] = field(default_factory=list)


def read_sections(
    content: bytes, skip_classes: frozenset[str] = frozenset()
) -> list[Section]:
    """The book in reading order. Elements with one of `skip_classes` are left out."""
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as archive:
            documents, titles = _read_index(archive)
            text = _Text(titles, skip_classes)
            for path in documents:
                text.add(path, ElementTree.fromstring(archive.read(path)))
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError) as error:
        raise EpubError("This is not a readable EPUB") from error
    return text.sections


def _read_index(archive) -> tuple[list[str], dict[tuple[str, str], str]]:
    """The documents in reading order, and the titles by document and element id."""
    container = ElementTree.fromstring(archive.read("META-INF/container.xml"))
    package_path = next(container.iterfind(".//{*}rootfile")).get("full-path")
    package = ElementTree.fromstring(archive.read(package_path))

    items = {item.get("id"): item for item in package.iterfind(".//{*}item")}
    documents = [
        _resolve(package_path, items[ref.get("idref")].get("href"))[0]
        for ref in package.iterfind(".//{*}itemref")
    ]

    titles = {}
    for item in items.values():
        if item.get("media-type") != NCX:
            continue
        ncx_path = _resolve(package_path, item.get("href"))[0]
        ncx = ElementTree.fromstring(archive.read(ncx_path))
        for point in ncx.iterfind(".//{*}navPoint"):
            label = point.findtext("{*}navLabel/{*}text", "")
            source = point.find("{*}content").get("src")
            titles.setdefault(_resolve(ncx_path, source), " ".join(label.split()))

    return documents, titles


def _resolve(base: str, href: str) -> tuple[str, str]:
    """The path inside the archive and the element id that a link points to."""
    path, _, fragment = href.partition("#")
    full = posixpath.normpath(posixpath.join(posixpath.dirname(base), unquote(path)))
    return full, fragment


class _Text:
    def __init__(
        self, titles: dict[tuple[str, str], str], skip_classes: frozenset[str]
    ):
        self._titles = titles
        self._skip_classes = skip_classes
        self._line: list[str] = []
        # for what comes before the first entry of the table of contents
        self.sections = [Section("Beginning")]

    def add(self, path: str, document: ElementTree.Element) -> None:
        self._start_at(path, "")
        body = document.find("{*}body")
        if body is not None:
            self._walk(path, body)

    def _walk(self, path: str, element: ElementTree.Element) -> None:
        tag = element.tag.rpartition("}")[2]
        if tag in SKIPPED or self._skip_classes & set(element.get("class", "").split()):
            return
        if element.get("id"):
            self._start_at(path, element.get("id"))
        if tag in BLOCKS:
            self._end_block()
        if tag == "br":
            self._line.append("\n")

        self._write(element.text)
        for child in element:
            self._walk(path, child)
            self._write(child.tail)

        if tag in BLOCKS:
            self._end_block(heading=tag in HEADINGS)

    def _start_at(self, path: str, element_id: str) -> None:
        title = self._titles.get((path, element_id))
        if title is not None:
            self._end_block()
            self.sections.append(Section(title))

    def _write(self, text: str | None) -> None:
        if text:
            # line breaks in the markup are only spaces, real ones come from <br>
            self._line.append(re.sub(r"\s+", " ", text))

    def _end_block(self, heading: bool = False) -> None:
        text = re.sub(r" *\n[ \n]*", "\n", re.sub(" +", " ", "".join(self._line)))
        self._line.clear()
        if text.strip():
            self.sections[-1].blocks.append(Block(text.strip(), heading))
