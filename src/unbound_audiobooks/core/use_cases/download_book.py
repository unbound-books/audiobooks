from ..ports import BookDownloads, UserLibrary


class DownloadBook:
    def __init__(self, downloads: BookDownloads, library: UserLibrary):
        self._downloads = downloads
        self._library = library

    def execute(self, book_id: int) -> None:
        self._downloads.download(book_id)
        self._library.add(book_id)
