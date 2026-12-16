from ..domain.book import BookId
from ..domain.shelf import ShelfEntry
from ..ports import ReadingShelves


class WantBook:
    def __init__(self, shelves: ReadingShelves):
        self._shelves = shelves

    def execute(self, book_id: BookId) -> ShelfEntry:
        entry = self._shelves.find(book_id) or ShelfEntry(book_id)
        wanted = entry.want_to_read()
        self._shelves.put(wanted)
        return wanted
