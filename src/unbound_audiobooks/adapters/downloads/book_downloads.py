from functools import partial

from unbound_audiobooks.core.domain.book import Format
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

    def check(self, book_id: int, book_format: Format) -> None:
        if not self._files.has(book_id, book_format):
            self._source.check(book_id, book_format)

    def download(self, book_id: int, book_format: Format) -> None:
        self._flights.run(
            (book_id, book_format), partial(self._keep, book_id, book_format)
        )

    def watch(self) -> ProgressWatch:
        return self._progress.watch()

    def _keep(self, book_id: int, book_format: Format) -> None:
        with self._progress.track(book_id, book_format) as on_progress:
            if not self._files.has(book_id, book_format):
                content = self._source.fetch(book_id, book_format, on_progress)
                self._files.save(book_id, book_format, content)
