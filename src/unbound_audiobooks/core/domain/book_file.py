from dataclasses import dataclass


@dataclass(frozen=True)
class BookFile:
    """A file inside a book: a chapter, a stylesheet, a picture."""

    content: bytes
    media_type: str
