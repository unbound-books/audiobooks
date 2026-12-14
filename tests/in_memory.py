from unbound_audiobooks.core.domain.book import Format, LibraryBook
from unbound_audiobooks.core.domain.download import Download, DownloadState
from unbound_audiobooks.core.domain.errors import BookUnavailable


class InMemoryDownloadWatch:
    def __init__(self, pending: list[Download]):
        self.pending = pending

    def updates(self):
        latest = {(d.book_id, d.format): d for d in self.pending}
        self.pending = []
        return list(latest.values())

    def close(self):
        pass


class InMemoryBookDownloads:
    def __init__(self, available: set[tuple[int, Format]] | None = None):
        self.available = available or set()
        self.kept: set[tuple[int, Format]] = set()
        self._watches: list[InMemoryDownloadWatch] = []

    def check(self, book_id, book_format):
        if (book_id, book_format) not in self.available:
            raise BookUnavailable(f"There is no book {book_id}")

    def download(self, book_id, book_format):
        try:
            self.check(book_id, book_format)
        except BookUnavailable as error:
            self.report(
                Download(book_id, book_format, DownloadState.FAILED, error=str(error))
            )
            raise
        self.kept.add((book_id, book_format))
        self.report(Download(book_id, book_format, DownloadState.DONE))

    def watch(self):
        watch = InMemoryDownloadWatch([])
        self._watches.append(watch)
        return watch

    def report(self, download: Download):
        for watch in self._watches:
            watch.pending.append(download)


class InMemoryUserLibrary:
    def __init__(self):
        self._books: set[tuple[int, Format]] = set()

    def add(self, book_id, book_format):
        self._books.add((book_id, book_format))

    def has(self, book_id, book_format):
        return (book_id, book_format) in self._books

    def books(self):
        return [LibraryBook(*book) for book in self._books]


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
