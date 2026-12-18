from typing import Protocol

from .domain.book import FIRST_PAGE, Book, BookId, Chapters, PageNumber, SearchResult
from .domain.download import Download
from .domain.narration import Narration
from .domain.picture import Image, PictureNumber
from .domain.shelf import ShelfEntry


class DownloadWatch(Protocol):
    def updates(self) -> list[Download]:
        """The latest of each download that changed since the last call.

        The first call tells what is under way.
        """
        ...

    def close(self) -> None: ...


class BookDownloads(Protocol):
    """The books we download and keep."""

    def check(self, book_id: BookId) -> None:
        """Raises BookUnavailable if we can't get it, and DownloadFailed if we
        can't find out.
        """
        ...

    def download(self, book_id: BookId) -> None:
        """Gets the book and keeps it. Returns once we have it.

        Raises BookUnavailable or DownloadFailed, as `check` does.
        """
        ...

    def watch(self) -> DownloadWatch:
        """How the downloads are going."""
        ...


class BookCatalog(Protocol):
    """The books there are to get."""

    def find(self, book_id: BookId) -> Book | None:
        """Raises CatalogUnavailable if we can't ask."""
        ...

    def search(
        self,
        text: str = "",
        genre: str | None = None,
        page: PageNumber = FIRST_PAGE,
        *,
        size: int,
    ) -> SearchResult:
        """The best matches first, `size` to a page. Without any text every book
        matches, and the most downloaded come first.

        Raises CatalogUnavailable if we can't ask.
        """
        ...


class BookTexts(Protocol):
    """What there is to read in the books we keep."""

    def chapters(self, book_id: BookId) -> Chapters:
        """Raises BookUnavailable if we don't have the book."""
        ...


class BookPictures(Protocol):
    """The pictures in the books we keep."""

    def picture(self, book_id: BookId, number: PictureNumber) -> Image:
        """Raises BookUnavailable if we don't have the book, or it has no such picture."""
        ...


class Narrator(Protocol):
    """Reads aloud."""

    def narrate(self, text: str) -> Narration:
        """Raises NarrationFailed if it can't."""
        ...


class UserLibrary(Protocol):
    """The books the user has."""

    def add(self, book_id: BookId) -> None: ...

    def has(self, book_id: BookId) -> bool: ...

    def books(self) -> list[BookId]: ...


class ReadingShelves(Protocol):
    """The books the user wants to read, is reading or has finished."""

    def find(self, book_id: BookId) -> ShelfEntry | None: ...

    def put(self, entry: ShelfEntry) -> None:
        """Replaces the book's entry, which becomes the most recently touched."""
        ...

    def remove(self, book_id: BookId) -> None: ...

    def entries(self) -> list[ShelfEntry]:
        """The most recently touched comes first."""
        ...
