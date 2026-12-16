from ..domain.book import BookId
from ..ports import BookDownloads


class CheckBook:
    """Whether a book can be had, before going to get it."""

    def __init__(self, downloads: BookDownloads):
        self._downloads = downloads

    def execute(self, book_id: BookId) -> None:
        self._downloads.check(book_id)
