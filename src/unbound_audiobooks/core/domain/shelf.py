from dataclasses import dataclass, replace
from enum import StrEnum

from .book import BookId


class Status(StrEnum):
    READING = "reading"
    WANT = "want"
    FINISHED = "finished"


@dataclass(frozen=True)
class Progress:
    """How far into a book, from 0 (the start) to 1 (the end)."""

    value: float

    def __post_init__(self):
        if not 0 <= self.value <= 1:
            raise ValueError(f"Progress must be between 0 and 1, got {self.value}")


@dataclass(frozen=True)
class ShelfEntry:
    book_id: BookId
    status: Status = Status.WANT
    progress: Progress = Progress(0)

    def want_to_read(self) -> "ShelfEntry":
        return replace(self, status=Status.WANT)

    def start_reading(self) -> "ShelfEntry":
        return replace(self, status=Status.READING)

    def finish(self) -> "ShelfEntry":
        """A finished book has been read to the end."""
        return replace(self, status=Status.FINISHED, progress=Progress(1))

    def read_to(self, progress: Progress) -> "ShelfEntry":
        """Making progress in a book means we are reading it."""
        return replace(self.start_reading(), progress=progress)
