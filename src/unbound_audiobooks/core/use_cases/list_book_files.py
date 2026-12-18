from ..domain.book import BookId
from ..ports import BookArchive


class ListBookFiles:
    def __init__(self, archive: BookArchive):
        self._archive = archive

    def execute(self, book_id: BookId) -> dict[str, int]:
        return self._archive.sizes(book_id)
