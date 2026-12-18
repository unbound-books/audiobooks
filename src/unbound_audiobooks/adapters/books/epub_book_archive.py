"""The files of the books we keep."""

from typing import BinaryIO

from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.book_file import BookFile
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.lib import epub

from .folder import FolderBookFiles


class EpubBookArchive:
    def __init__(self, files: FolderBookFiles):
        self._files = files

    def sizes(self, book_id: BookId) -> dict[str, int]:
        with self._open(book_id) as book:
            return epub.list_files(book)

    def file(self, book_id: BookId, path: str) -> BookFile:
        with self._open(book_id) as book:
            found = epub.read_file(book, path)
        if found is None:
            raise BookUnavailable(f"Book {book_id} has no file {path}")
        return BookFile(found.content, found.media_type)

    def _open(self, book_id: BookId) -> BinaryIO:
        book = self._files.open(book_id)
        if book is None:
            raise BookUnavailable(f"Book {book_id} isn't downloaded")
        return book
