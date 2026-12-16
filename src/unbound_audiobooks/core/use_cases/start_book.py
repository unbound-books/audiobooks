from ..domain.book import BookId
from ..domain.shelf import ShelfEntry
from ..ports import ReadingShelves


class StartBook:
    def __init__(self, shelves: ReadingShelves):
        self._shelves = shelves

    def execute(self, book_id: BookId) -> ShelfEntry:
        entry = self._shelves.find(book_id) or ShelfEntry(book_id)
        started = entry.start_reading()
        self._shelves.put(started)
        return started
