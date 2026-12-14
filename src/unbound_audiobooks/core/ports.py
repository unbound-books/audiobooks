from typing import Protocol

from .domain.book import Chapter
from .domain.download import Download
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

    def check(self, book_id: int) -> None:
        """Raises BookUnavailable if we can't get it."""
        ...

    def download(self, book_id: int) -> None:
        """Gets the book and keeps it. Returns once we have it."""
        ...

    def watch(self) -> DownloadWatch:
        """How the downloads are going."""
        ...


class BookTexts(Protocol):
    """What there is to read in the books we keep."""

    def chapters(self, book_id: int) -> list[Chapter]:
        """In reading order. Raises BookUnavailable if we don't have the book."""
        ...


class UserLibrary(Protocol):
    """The books the user has."""

    def add(self, book_id: int) -> None: ...

    def has(self, book_id: int) -> bool: ...

    def books(self) -> list[int]: ...


class ReadingShelves(Protocol):
    """The books the user wants to read, is reading or has finished."""

    def find(self, book_id: int) -> ShelfEntry | None: ...

    def put(self, entry: ShelfEntry) -> None:
        """Replaces the book's entry, which becomes the most recently touched."""
        ...

    def remove(self, book_id: int) -> None: ...

    def entries(self) -> list[ShelfEntry]:
        """The most recently touched comes first."""
        ...
