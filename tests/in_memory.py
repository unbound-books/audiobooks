import io
import wave

from unbound_audiobooks.core.domain.book import (
    FIRST_PAGE,
    BookId,
    BookSummary,
    SearchResult,
)
from unbound_audiobooks.core.domain.download import Download, DownloadState
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.domain.narration import Narration


class InMemoryDownloadWatch:
    def __init__(self, pending: list[Download]):
        self.pending = pending

    def updates(self):
        latest = {d.book_id: d for d in self.pending}
        self.pending = []
        return list(latest.values())

    def close(self):
        pass


class InMemoryBookDownloads:
    def __init__(self, available: set[BookId] | None = None):
        self.available = available or set()
        self.kept: set[BookId] = set()
        self._watches: list[InMemoryDownloadWatch] = []

    def check(self, book_id):
        if book_id not in self.available:
            raise BookUnavailable(f"There is no book {book_id}")

    def download(self, book_id):
        try:
            self.check(book_id)
        except BookUnavailable as error:
            self.report(Download(book_id, DownloadState.FAILED, error=str(error)))
            raise
        self.kept.add(book_id)
        self.report(Download(book_id, DownloadState.DONE))

    def watch(self):
        watch = InMemoryDownloadWatch([])
        self._watches.append(watch)
        return watch

    def report(self, download: Download):
        for watch in self._watches:
            watch.pending.append(download)


class InMemoryUserLibrary:
    def __init__(self):
        self._books: set[BookId] = set()

    def add(self, book_id):
        self._books.add(book_id)

    def has(self, book_id):
        return book_id in self._books

    def books(self):
        return list(self._books)


class InMemoryReadingShelves:
    def __init__(self):
        # the most recently touched comes first
        self._entries = []

    def find(self, book_id):
        return next((e for e in self._entries if e.book_id == book_id), None)

    def put(self, entry):
        self.remove(entry.book_id)
        self._entries.insert(0, entry)

    def remove(self, book_id):
        self._entries = [e for e in self._entries if e.book_id != book_id]

    def entries(self):
        return list(self._entries)


class InMemoryBookCatalog:
    def __init__(self, *books):
        self._books = {book.id: book for book in books}

    def find(self, book_id):
        return self._books.get(book_id)

    def search(self, text="", genre=None, page=FIRST_PAGE, *, size):
        words = text.lower().split()
        found = [
            BookSummary(book.id, book.title, book.authors, book.downloads, book.genres)
            for book in sorted(self._books.values(), key=lambda b: -b.downloads)
            if (genre is None or genre in book.genres)
            and all(
                word in " ".join([book.title, *book.authors]).lower() for word in words
            )
        ]
        return SearchResult(
            found[(page.value - 1) * size : page.value * size], len(found)
        )


class InMemoryNarrator:
    """Silence, as long as the text is."""

    def narrate(self, text):
        content = io.BytesIO()
        with wave.open(content, "wb") as file:
            file.setnchannels(1)
            file.setsampwidth(2)
            file.setframerate(8000)
            file.writeframes(bytes(2 * 100 * len(text)))
        return Narration(content.getvalue(), "audio/wav")


class InMemoryBookArchive:
    def __init__(self, books):
        self._books = books

    def sizes(self, book_id):
        return {path: len(file.content) for path, file in self._files(book_id).items()}

    def file(self, book_id, path):
        files = self._files(book_id)
        if path not in files:
            raise BookUnavailable(f"Book {book_id} has no file {path}")
        return files[path]

    def _files(self, book_id):
        if book_id not in self._books:
            raise BookUnavailable(f"Book {book_id} isn't downloaded")
        return self._books[book_id]
