from typing import Protocol

from .domain.book import Format


class BookSource(Protocol):
    """Where books come from."""

    def fetch(self, book_id: int, book_format: Format) -> bytes: ...


class BookFiles(Protocol):
    """The books we keep."""

    def has(self, book_id: int, book_format: Format) -> bool: ...

    def save(self, book_id: int, book_format: Format, content: bytes) -> None: ...


class UserLibrary(Protocol):
    """The books the user has."""

    def add(self, book_id: int, book_format: Format) -> None: ...

    def has(self, book_id: int, book_format: Format) -> bool: ...
