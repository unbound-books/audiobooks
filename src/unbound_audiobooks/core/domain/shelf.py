from dataclasses import dataclass, replace
from enum import StrEnum


class Status(StrEnum):
    READING = "reading"
    WANT = "want"
    FINISHED = "finished"


@dataclass(frozen=True)
class ShelfEntry:
    book_id: int
    status: Status = Status.WANT
    # how far into the book, from 0 to 1
    progress: float = 0

    def want_to_read(self) -> "ShelfEntry":
        return replace(self, status=Status.WANT)

    def start_reading(self) -> "ShelfEntry":
        return replace(self, status=Status.READING)

    def finish(self) -> "ShelfEntry":
        """A finished book has been read to the end."""
        return replace(self, status=Status.FINISHED, progress=1)

    def read_to(self, progress: float) -> "ShelfEntry":
        """Making progress in a book means we are reading it."""
        return replace(self.start_reading(), progress=progress)
