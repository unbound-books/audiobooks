"""Reads the text and pictures of an EPUB, split the way its table of contents has it."""

import io
import posixpath
import re
import zipfile
from dataclasses import dataclass, field
from typing import BinaryIO
from urllib.parse import unquote
from xml.etree import ElementTree

from selectolax.lexbor import LexborHTMLParser, LexborNode

HEADINGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
# elements that end the line of text before them
BLOCKS = HEADINGS | set(
    "address article aside blockquote body dd div dl dt figcaption figure footer "
    "header hr li main nav ol p pre section table ul".split()
)
CELLS = {"td", "th"}
# nothing in these reads as running text
SKIPPED = {"script", "style", "svg"}
NCX = "application/x-dtbncx+xml"
# an SVG is left out, as it can carry script that runs when it is opened directly
PICTURE_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}
# how selectolax names the nodes that are not elements
TEXT, COMMENT = "-text", "-comment"


class EpubError(Exception):
    pass


@dataclass(frozen=True)
class Paragraph:
    text: str
    heading: bool = False


@dataclass(frozen=True)
class Picture:
    # its place among the images the book lists, starting from 1
    number: int


Block = Paragraph | Picture


@dataclass(frozen=True)
class Image:
    content: bytes
    media_type: str


@dataclass
class Section:
    title: str
    blocks: list[Block] = field(default_factory=list)


def read_sections(
    content: bytes,
    skip_classes: frozenset[str] = frozenset(),
    skip_pages: frozenset[str] = frozenset(),
) -> list[Section]:
    """The book in reading order.

    Elements with one of `skip_classes` are left out, and so are the documents
    that have an element with one of `skip_pages`.
    """
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as archive:
            documents, titles, pictures = _read_index(archive)
            text = _Text(titles, pictures, skip_classes, skip_pages)
            for path in documents:
                text.add(path, archive.read(path))
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError) as error:
        raise EpubError("This is not a readable EPUB") from error
    return text.sections


def read_picture(source: BinaryIO, number: int) -> Image | None:
    """The picture with this number, which is its place among those the book lists.

    Nothing if the book has no such picture.
    """
    try:
        with zipfile.ZipFile(source) as archive:
            package_path, package = _read_package(archive)
            pictures = _list_pictures(package_path, package)
            if not 1 <= number <= len(pictures):
                return None
            path, media_type = pictures[number - 1]
            return Image(archive.read(path), media_type)
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError) as error:
        raise EpubError("This is not a readable EPUB") from error


def _read_package(archive) -> tuple[str, ElementTree.Element]:
    container = ElementTree.fromstring(archive.read("META-INF/container.xml"))
    package_path = next(container.iterfind(".//{*}rootfile")).get("full-path")
    return package_path, ElementTree.fromstring(archive.read(package_path))


def _list_pictures(package_path: str, package: ElementTree.Element):
    """The path and media type of each picture, in the order the book lists them."""
    return [
        (_resolve(package_path, item.get("href"))[0], item.get("media-type"))
        for item in package.iterfind(".//{*}item")
        if item.get("media-type") in PICTURE_TYPES
    ]


def _read_index(
    archive,
) -> tuple[list[str], dict[tuple[str, str], str], dict[str, int]]:
    """The documents in reading order, the titles by document and element id, and
    the numbers of the pictures by their path."""
    package_path, package = _read_package(archive)

    items = {item.get("id"): item for item in package.iterfind(".//{*}item")}
    documents = [
        _resolve(package_path, items[ref.get("idref")].get("href"))[0]
        for ref in package.iterfind(".//{*}itemref")
    ]
    pictures = {
        path: number
        for number, (path, _) in enumerate(
            _list_pictures(package_path, package), start=1
        )
    }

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

    return documents, titles, pictures


def _resolve(base: str, href: str) -> tuple[str, str]:
    """The path inside the archive and the element id that a link points to."""
    path, _, fragment = href.partition("#")
    full = posixpath.normpath(posixpath.join(posixpath.dirname(base), unquote(path)))
    return full, fragment


class _Text:
    def __init__(
        self,
        titles: dict[tuple[str, str], str],
        pictures: dict[str, int],
        skip_classes: frozenset[str],
        skip_pages: frozenset[str],
    ):
        self._titles = titles
        self._pictures = pictures
        self._skip_classes = skip_classes
        self._page_marks = ", ".join(f'[class~="{name}"]' for name in skip_pages)
        self._line: list[str] = []
        # for what comes before the first entry of the table of contents
        self.sections = [Section("Beginning")]

    def add(self, path: str, content: bytes) -> None:
        self._start_at(path, "")
        document = LexborHTMLParser(content)
        if document.body is None:
            return
        if self._page_marks and document.css_first(self._page_marks):
            return
        self._walk(path, document.body)

    def _walk(self, path: str, node: LexborNode) -> None:
        tag = node.tag
        if tag == TEXT:
            self._write(node.text_content)
            return
        if tag == COMMENT:
            return

        attributes = node.attributes
        if tag in SKIPPED or self._skip_classes & set(
            (attributes.get("class") or "").split()
        ):
            return
        if attributes.get("id"):
            self._start_at(path, attributes["id"])
        if tag == "img":
            self._add_picture(path, attributes.get("src") or "")
            return
        if tag in BLOCKS:
            self._end_block()
        if tag == "br":
            self._line.append("\n")

        for child in node.iter(include_text=True):
            self._walk(path, child)

        if tag in CELLS:
            self._line.append(" ")
        if tag == "tr":
            self._line.append("\n")
        if tag in BLOCKS:
            self._end_block(heading=tag in HEADINGS)

    def _start_at(self, path: str, element_id: str) -> None:
        title = self._titles.get((path, element_id))
        if title is not None:
            self._end_block()
            self.sections.append(Section(title))

    def _add_picture(self, path: str, source: str) -> None:
        # one that the book doesn't hold, such as a link to the web, can't be shown
        number = self._pictures.get(_resolve(path, source)[0])
        if number is not None:
            self._end_block()
            self.sections[-1].blocks.append(Picture(number))

    def _write(self, text: str | None) -> None:
        if text:
            # line breaks in the markup are only spaces, real ones come from <br>
            self._line.append(re.sub(r"\s+", " ", text))

    def _end_block(self, heading: bool = False) -> None:
        text = re.sub(r" *\n[ \n]*", "\n", re.sub(" +", " ", "".join(self._line)))
        self._line.clear()
        if text.strip():
            self.sections[-1].blocks.append(Paragraph(text.strip(), heading))
