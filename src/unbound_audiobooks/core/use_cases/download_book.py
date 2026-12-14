from ..domain.book import Format
from ..ports import BookFiles, BookSource, UserLibrary


class DownloadBook:
    def __init__(self, source: BookSource, files: BookFiles, library: UserLibrary):
        self._source = source
        self._files = files
        self._library = library

    def execute(self, book_id: int, book_format: Format) -> None:
        if not self._files.has(book_id, book_format):
            content = self._source.fetch(book_id, book_format)
            self._files.save(book_id, book_format, content)

        # even when we already had the file
        self._library.add(book_id, book_format)
