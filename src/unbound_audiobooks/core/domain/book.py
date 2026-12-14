from dataclasses import dataclass


# the genres with a place of their own in the app, in the order they are shown
FEATURED_GENRES = (
    "Novels",
    "Adventure",
    "Romance",
    "Science-Fiction & Fantasy",
    "Crime, Thrillers and Mystery",
    "Philosophy & Ethics",
)


@dataclass(frozen=True)
class BookSummary:
    """What tells a book apart in a list."""

    id: int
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
class Chapter:
    title: str
    paragraphs: list[str]

    @property
    def length(self) -> int:
        """In characters, which tells how much of the book it is."""
        return sum(len(paragraph) for paragraph in self.paragraphs)
