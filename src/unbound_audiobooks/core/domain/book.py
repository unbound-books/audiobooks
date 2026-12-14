from dataclasses import dataclass


@dataclass(frozen=True)
class Chapter:
    title: str
    paragraphs: list[str]

    @property
    def length(self) -> int:
        """In characters, which tells how much of the book it is."""
        return sum(len(paragraph) for paragraph in self.paragraphs)
