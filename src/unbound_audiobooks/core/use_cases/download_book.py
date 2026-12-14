from ..domain.book import Format
from ..ports import BookDownloads, UserLibrary


class DownloadBook:
    def __init__(self, downloads: BookDownloads, library: UserLibrary):
        self._downloads = downloads
        self._library = library

    def execute(self, book_id: int, book_format: Format) -> None:
        self._downloads.download(book_id, book_format)
        self._library.add(book_id, book_format)
