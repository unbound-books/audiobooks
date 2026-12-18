from dataclasses import dataclass


@dataclass(frozen=True)
class PictureNumber:
    """Pictures are numbered from 1, in the order the book lists them."""

    value: int

    def __post_init__(self):
        if self.value < 1:
            raise ValueError(f"A picture number must be 1 or more, got {self.value}")

    def __str__(self) -> str:
        return str(self.value)


@dataclass(frozen=True)
class Image:
    """A picture of a book, as a file."""

    content: bytes
    media_type: str
