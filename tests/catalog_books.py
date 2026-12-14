"""Sample books, as the core sees them."""

from unbound_audiobooks.core.domain.book import Book, BookSummary

EMMA = Book(
    158,
    "Emma",
    ["Austen, Jane"],
    300,
    ["Novels", "Romance"],
    synopsis="A matchmaker.",
    subjects=["Love stories"],
)
DRACULA = Book(
    345,
    "Dracula",
    ["Stoker, Bram"],
    500,
    ["Crime, Thrillers and Mystery"],
    synopsis="A count.",
    subjects=["Vampires -- Fiction"],
)
PERSUASION = Book(
    105,
    "Persuasion",
    ["Austen, Jane"],
    200,
    ["Romance", "Novels"],
    synopsis="",
    subjects=[],
)
COOKERY = Book(10, "Cookery", [], 100, [], synopsis="", subjects=[])
SAMPLE = (EMMA, DRACULA, PERSUASION, COOKERY)


def summary(book: Book) -> BookSummary:
    return BookSummary(book.id, book.title, book.authors, book.downloads, book.genres)
