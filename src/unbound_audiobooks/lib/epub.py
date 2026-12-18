"""Reads the files of an EPUB, which is a zip with a package that says what they are."""

import mimetypes
import posixpath
import zipfile
from dataclasses import dataclass
from typing import BinaryIO
from urllib.parse import unquote
from xml.etree import ElementTree


class EpubError(Exception):
    pass


@dataclass(frozen=True)
class File:
    content: bytes
    media_type: str


def list_files(source: BinaryIO) -> dict[str, int]:
    """The size of each file in the book, by its path."""
    try:
        with zipfile.ZipFile(source) as archive:
            return {
                info.filename: info.file_size
                for info in archive.infolist()
                if not info.is_dir()
            }
    except zipfile.BadZipFile as error:
        raise EpubError("This is not a readable EPUB") from error


def read_file(source: BinaryIO, path: str) -> File | None:
    """The file at this path in the book, or nothing if there is none."""
    try:
        with zipfile.ZipFile(source) as archive:
            try:
                content = archive.read(path)
            except KeyError:
                return None
            return File(content, _media_type(archive, path))
    except zipfile.BadZipFile as error:
        raise EpubError("This is not a readable EPUB") from error


def _media_type(archive, path: str) -> str:
    """What the book says the file is, or else what its name suggests."""
    try:
        package_path, package = _read_package(archive)
        for item in package.iterfind(".//{*}item"):
            if _resolve(package_path, item.get("href")) == path:
                return item.get("media-type")
    except (KeyError, StopIteration, ElementTree.ParseError):
        pass
    return mimetypes.guess_type(path)[0] or "application/octet-stream"


def _read_package(archive) -> tuple[str, ElementTree.Element]:
    container = ElementTree.fromstring(archive.read("META-INF/container.xml"))
    package_path = next(container.iterfind(".//{*}rootfile")).get("full-path")
    return package_path, ElementTree.fromstring(archive.read(package_path))


def _resolve(base: str, href: str) -> str:
    """The path inside the archive that a link in the file at `base` points to."""
    path = href.partition("#")[0]
    return posixpath.normpath(posixpath.join(posixpath.dirname(base), unquote(path)))
