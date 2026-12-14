from unbound_audiobooks.core.domain.book import Book
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.ports import BookCatalog


class ViewBook:
    def __init__(self, catalog: BookCatalog):
        self._catalog = catalog

    def execute(self, book_id: int) -> Book:
        book = self._catalog.find(book_id)
        if book is None:
            raise BookUnavailable(f"There is no book {book_id}")
        return book
