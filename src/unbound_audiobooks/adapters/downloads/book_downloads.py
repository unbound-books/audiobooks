from functools import partial

from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.lib.single_flight import SingleFlight

from .folder import FolderBookFiles
from .progress import DownloadProgress, ProgressWatch
from .unbound_books import UnboundBooksSource


class UnboundBooksDownloads:
    """Books found through unbound-books and kept in a folder."""

    def __init__(
        self,
        source: UnboundBooksSource,
        files: FolderBookFiles,
        progress: DownloadProgress,
    ):
        self._source = source
        self._files = files
        self._progress = progress
        self._flights = SingleFlight()

    def check(self, book_id: BookId) -> None:
        if not self._files.has(book_id):
            self._source.check(book_id)

    def download(self, book_id: BookId) -> None:
        self._flights.run(book_id, partial(self._keep, book_id))

    def watch(self) -> ProgressWatch:
        return self._progress.watch()

    def _keep(self, book_id: BookId) -> None:
        with self._progress.track(book_id) as on_progress:
            if not self._files.has(book_id):
                content = self._source.fetch(book_id, on_progress)
                self._files.save(book_id, content)
