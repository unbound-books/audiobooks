from dataclasses import dataclass
from enum import StrEnum


class Format(StrEnum):
    EPUB = "epub"
    TXT = "txt"


@dataclass(frozen=True)
class LibraryBook:
    book_id: int
    format: Format
