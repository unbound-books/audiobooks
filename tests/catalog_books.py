from unbound_audiobooks.core.domain.book import Book, BookId, BookSummary

"""Sample books, as the core sees them."""


EMMA = Book(
    BookId(158),
    "Emma",
    ["Austen, Jane"],
    300,
    ["Novels", "Romance"],
    synopsis="A matchmaker.",
    subjects=["Love stories"],
)
DRACULA = Book(
    BookId(345),
    "Dracula",
    ["Stoker, Bram"],
    500,
    ["Crime, Thrillers and Mystery"],
    synopsis="A count.",
    subjects=["Vampires -- Fiction"],
)
PERSUASION = Book(
    BookId(105),
    "Persuasion",
    ["Austen, Jane"],
    200,
    ["Romance", "Novels"],
    synopsis="",
    subjects=[],
)
COOKERY = Book(BookId(10), "Cookery", [], 100, [], synopsis="", subjects=[])
SAMPLE = (EMMA, DRACULA, PERSUASION, COOKERY)


def summary(book: Book) -> BookSummary:
    return BookSummary(book.id, book.title, book.authors, book.downloads, book.genres)
