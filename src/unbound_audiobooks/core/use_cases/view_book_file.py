from ..domain.book import BookId
from ..domain.book_file import BookFile
from ..ports import BookArchive


class ViewBookFile:
    def __init__(self, archive: BookArchive):
        self._archive = archive

    def execute(self, book_id: BookId, path: str) -> BookFile:
        return self._archive.file(book_id, path)
