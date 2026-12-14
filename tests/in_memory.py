from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.errors import BookUnavailable


class InMemoryBookSource:
    def __init__(self, books: dict[tuple[int, Format], bytes] | None = None):
        self.books = books or {}

    def fetch(self, book_id, book_format):
        if (book_id, book_format) not in self.books:
            raise BookUnavailable(f"There is no book {book_id}")
        return self.books[book_id, book_format]


class InMemoryBookFiles:
    def __init__(self):
        self.files: dict[tuple[int, Format], bytes] = {}

    def has(self, book_id, book_format):
        return (book_id, book_format) in self.files

    def save(self, book_id, book_format, content):
        self.files[book_id, book_format] = content


class InMemoryUserLibrary:
    def __init__(self):
        self._books: set[tuple[int, Format]] = set()

    def add(self, book_id, book_format):
        self._books.add((book_id, book_format))

    def has(self, book_id, book_format):
        return (book_id, book_format) in self._books
