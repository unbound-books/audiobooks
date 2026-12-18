from collections.abc import Iterator
from dataclasses import dataclass

from .picture import PictureNumber

# the genres with a place of their own in the app, in the order they are shown
FEATURED_GENRES = (
    "Novels",
    "Adventure",
    "Romance",
    "Science-Fiction & Fantasy",
    "Crime, Thrillers and Mystery",
    "Philosophy & Ethics",
)

# every genre offered for browsing, in the order they are shown
GENRES = FEATURED_GENRES + (
    "Biographies",
    "Historical Novels",
    "Humour",
    "Short Stories",
    "Poetry",
    "Mythology, Legends & Folklore",
)


@dataclass(frozen=True)
class BookId:
    value: int

    def __post_init__(self):
        if self.value < 1:
            raise ValueError(f"A book id must be 1 or more, got {self.value}")

    def __str__(self) -> str:
        return str(self.value)


@dataclass(frozen=True)
class PageNumber:
    """Pages are numbered from 1."""

    value: int

    def __post_init__(self):
        if self.value < 1:
            raise ValueError(f"A page number must be 1 or more, got {self.value}")


FIRST_PAGE = PageNumber(1)


@dataclass(frozen=True)
class ChapterNumber:
    """Chapters are numbered from 1."""

    value: int

    def __post_init__(self):
        if self.value < 1:
            raise ValueError(f"A chapter number must be 1 or more, got {self.value}")

    def __str__(self) -> str:
        return str(self.value)


@dataclass(frozen=True)
class BookSummary:
    """What tells a book apart in a list."""

    id: BookId
    title: str
    authors: list[str]
    downloads: int
    genres: list[str]


@dataclass(frozen=True)
class Book(BookSummary):
    synopsis: str
    subjects: list[str]


@dataclass(frozen=True)
class SearchResult:
    books: list[BookSummary]
    # how many match, of which books may be only the first
    total: int


@dataclass(frozen=True)
class Paragraph:
    text: str

    @property
    def length(self) -> int:
        return len(self.text)


@dataclass(frozen=True)
class Picture:
    """Where a picture of the book is shown, between paragraphs."""

    number: PictureNumber

    @property
    def length(self) -> int:
        """Pictures have no characters."""
        return 0


Block = Paragraph | Picture


@dataclass(frozen=True)
class Chapter:
    title: str
    blocks: list[Block]

    @property
    def length(self) -> int:
        """In characters, which tells how much of the book it is."""
        return sum(block.length for block in self.blocks)


@dataclass(frozen=True)
class Chapters:
    """A book's chapters, in reading order."""

    items: list[Chapter]

    def __contains__(self, number: ChapterNumber) -> bool:
        return number.value <= len(self.items)

    def __getitem__(self, number: ChapterNumber) -> Chapter:
        return self.items[number.value - 1]

    def numbered(self) -> Iterator[tuple[ChapterNumber, Chapter]]:
        for value, chapter in enumerate(self.items, start=1):
            yield ChapterNumber(value), chapter
