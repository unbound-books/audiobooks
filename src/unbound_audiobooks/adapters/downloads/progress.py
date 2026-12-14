"""How far the downloads are, lost on a restart together with the downloads."""

import threading
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import replace

from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.download import Download, DownloadState
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed


class ProgressWatch:
    """One watcher's news, so that nothing is missed between two looks."""

    def __init__(self, on_close: Callable[["ProgressWatch"], None]):
        self._on_close = on_close
        # only the latest of each download is worth keeping
        self._news: dict[tuple[int, Format], Download] = {}
        self._lock = threading.Lock()

    def tell(self, download: Download) -> None:
        with self._lock:
            self._news[download.book_id, download.format] = download

    def updates(self) -> list[Download]:
        with self._lock:
            news, self._news = self._news, {}
        return list(news.values())

    def close(self) -> None:
        self._on_close(self)


class DownloadProgress:
    def __init__(self):
        self._active: dict[tuple[int, Format], Download] = {}
        self._watches: set[ProgressWatch] = set()
        # downloads and watchers run on different threads
        self._lock = threading.Lock()

    @contextmanager
    def track(
        self, book_id: int, book_format: Format
    ) -> Iterator[Callable[[int, int | None], None]]:
        """Follows a download for as long as the block runs, and tells how it ended.

        Gives a function to report the bytes received, and the total when known.
        """
        download = Download(book_id, book_format)
        self._publish(download)

        def on_progress(received: int, total: int | None) -> None:
            self._publish(replace(download, received=received, total=total))

        try:
            yield on_progress
        except BaseException as error:
            known = isinstance(error, (BookUnavailable, DownloadFailed))
            message = str(error) if known else "The download failed"
            self._publish(replace(download, state=DownloadState.FAILED, error=message))
            raise
        else:
            self._publish(replace(download, state=DownloadState.DONE))

    def watch(self) -> ProgressWatch:
        with self._lock:
            watch = ProgressWatch(self._forget)
            for download in self._active.values():
                watch.tell(download)
            self._watches.add(watch)
            return watch

    def _forget(self, watch: ProgressWatch) -> None:
        with self._lock:
            self._watches.discard(watch)

    def _publish(self, download: Download) -> None:
        key = (download.book_id, download.format)
        with self._lock:
            if download.state == DownloadState.DOWNLOADING:
                self._active[key] = download
            else:
                self._active.pop(key, None)

            for watch in self._watches:
                watch.tell(download)
