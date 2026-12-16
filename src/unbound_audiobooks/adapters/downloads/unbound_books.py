"""The books unbound-books knows of, fetched from the mirror it points to."""

from collections.abc import Callable

from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed
from unbound_audiobooks.lib.http_client import HttpClient, HttpError

# illustrated books are large and the mirror can be slow
BOOK_TIMEOUT = 30 * 60


class UnboundBooksSource:
    def __init__(self, http: HttpClient, catalog_url: str):
        self._http = http
        self._catalog_url = catalog_url.rstrip("/")

    def check(self, book_id: BookId) -> None:
        try:
            self._find_link(book_id)
        except HttpError as error:
            raise DownloadFailed("The catalog could not be reached") from error

    def fetch(
        self,
        book_id: BookId,
        on_progress: Callable[[int, int | None], None] = lambda received, total: None,
    ) -> bytes:
        try:
            download_link = self._find_link(book_id)
            content = self._http.get(
                download_link,
                timeout=BOOK_TIMEOUT,
                on_progress=on_progress,
            )
        except HttpError as error:
            raise DownloadFailed("The book could not be downloaded") from error

        _check(content)
        return content

    def _find_link(self, book_id: BookId) -> str:
        book = self._http.get_json(f"{self._catalog_url}/books/{book_id}")
        if book is None:
            raise BookUnavailable(f"There is no book {book_id}")

        link = book["download_links"].get("epub")
        if link is None:
            raise BookUnavailable(f"Book {book_id} has no EPUB file")
        return link


def _check(content: bytes) -> None:
    """Makes sure we got an epub: a zip whose first entry says what it is."""
    valid = content.startswith(b"PK\x03\x04") and (
        content[30:58] == b"mimetypeapplication/epub+zip"
    )
    if not valid:
        raise DownloadFailed("The file is not a valid EPUB")
