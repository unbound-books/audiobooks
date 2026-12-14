from typing import Protocol

from .domain.book import Format, LibraryBook
from .domain.download import Download


class DownloadWatch(Protocol):
    def updates(self) -> list[Download]:
        """The latest of each download that changed since the last call.

        The first call tells what is under way.
        """
        ...

    def close(self) -> None: ...


class BookDownloads(Protocol):
    """The books we download and keep."""

    def check(self, book_id: int, book_format: Format) -> None:
        """Raises BookUnavailable if we can't get it."""
        ...

    def download(self, book_id: int, book_format: Format) -> None:
        """Gets the book and keeps it. Returns once we have it."""
        ...

    def watch(self) -> DownloadWatch:
        """How the downloads are going."""
        ...


class UserLibrary(Protocol):
    """The books the user has."""

    def add(self, book_id: int, book_format: Format) -> None: ...

    def has(self, book_id: int, book_format: Format) -> bool: ...

    def books(self) -> list[LibraryBook]: ...
