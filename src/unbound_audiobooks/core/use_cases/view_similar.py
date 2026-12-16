from unbound_audiobooks.core.domain.book import BookId, BookSummary
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.ports import BookCatalog

SHOWN = 12


class ViewSimilar:
    """The most downloaded of each of the book's genres."""

    def __init__(self, catalog: BookCatalog):
        self._catalog = catalog

    def execute(self, book_id: BookId) -> dict[str, list[BookSummary]]:
        book = self._catalog.find(book_id)
        if book is None:
            raise BookUnavailable(f"There is no book {book_id}")

        return {genre: self._others(genre, book_id) for genre in book.genres}

    def _others(self, genre: str, book_id: BookId) -> list[BookSummary]:
        # one extra, as the book itself may be among them
        found = self._catalog.search(genre=genre, size=SHOWN + 1).books
        return [other for other in found if other.id != book_id][:SHOWN]
