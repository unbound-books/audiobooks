"""The books unbound-books knows of, fetched from the mirror it points to."""

from collections.abc import Callable

from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed
from unbound_audiobooks.lib.http_client import HttpClient, HttpError


# illustrated books are large and the mirror can be slow
BOOK_TIMEOUT = 30 * 60


class UnboundBooksSource:
    def __init__(self, http: HttpClient, catalog_url: str):
        self._http = http
        self._catalog_url = catalog_url.rstrip("/")

    def check(self, book_id: int, book_format: Format) -> None:
        try:
            self._find_link(book_id, book_format)
        except HttpError as error:
            raise DownloadFailed("The catalog could not be reached") from error

    def fetch(
        self,
        book_id: int,
        book_format: Format,
        on_progress: Callable[[int, int | None], None] = lambda received, total: None,
    ) -> bytes:
        try:
            download_link = self._find_link(book_id, book_format)
            content = self._http.get(
                download_link,
                timeout=BOOK_TIMEOUT,
                on_progress=on_progress,
            )
        except HttpError as error:
            raise DownloadFailed("The book could not be downloaded") from error

        _check(content, book_format)
        return content

    def _find_link(self, book_id: int, book_format: Format) -> str:
        book = self._http.get_json(f"{self._catalog_url}/books/{book_id}")
        if book is None:
            raise BookUnavailable(f"There is no book {book_id}")

        link = book["download_links"].get(book_format)
        if link is None:
            raise BookUnavailable(f"Book {book_id} has no {book_format} file")
        return link


def _check(content: bytes, book_format: Format) -> None:
    """Makes sure we got the kind of file we asked for."""
    if book_format == Format.EPUB:
        # an epub is a zip whose first entry says what it is
        valid = content.startswith(b"PK\x03\x04") and (
            content[30:58] == b"mimetypeapplication/epub+zip"
        )
    else:
        valid = bool(content) and b"\0" not in content and _is_utf8(content)

    if not valid:
        raise DownloadFailed(f"The file is not a valid {book_format}")


def _is_utf8(content: bytes) -> bool:
    try:
        content.decode("utf-8")
    except UnicodeDecodeError:
        return False
    return True
