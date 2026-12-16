from ..domain.book import BookId
from ..domain.shelf import Progress, ShelfEntry
from ..ports import ReadingShelves


class SaveProgress:
    def __init__(self, shelves: ReadingShelves):
        self._shelves = shelves

    def execute(self, book_id: BookId, progress: Progress) -> ShelfEntry:
        entry = self._shelves.find(book_id) or ShelfEntry(book_id)
        read = entry.read_to(progress)
        self._shelves.put(read)
        return read
