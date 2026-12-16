from ..domain.book import BookId
from ..ports import ReadingShelves


class RemoveFromShelves:
    def __init__(self, shelves: ReadingShelves):
        self._shelves = shelves

    def execute(self, book_id: BookId) -> None:
        self._shelves.remove(book_id)
