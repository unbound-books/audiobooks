from concurrent.futures import ThreadPoolExecutor
from threading import Event

import pytest

from tests.in_memory import InMemoryBookDownloads
from unbound_audiobooks.adapters.downloads.book_downloads import UnboundBooksDownloads
from unbound_audiobooks.adapters.downloads.folder import FolderBookFiles
from unbound_audiobooks.adapters.downloads.progress import DownloadProgress
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.download import Download, DownloadState
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed


class FakeSource:
    """Has one book. Can be told to fail, or to wait before answering."""

    def __init__(self):
        self.fetched = 0
        self.fails = False
        self.started, self.release = Event(), Event()
        self.release.set()

    def check(self, book_id, book_format):
        if book_id != 84:
            raise BookUnavailable(f"There is no book {book_id}")

    def fetch(self, book_id, book_format, on_progress):
        self.check(book_id, book_format)
        self.fetched += 1
        self.started.set()
        assert self.release.wait(5)
        if self.fails:
            raise DownloadFailed("The mirror is down")
        on_progress(5, 12)
        return b"It was alive"


@pytest.fixture
def source():
    return FakeSource()


@pytest.fixture
def real(source, tmp_path):
    return UnboundBooksDownloads(source, FolderBookFiles(tmp_path), DownloadProgress())


@pytest.fixture(params=["memory", "real"])
def downloads(request, real):
    if request.param == "memory":
        return InMemoryBookDownloads({(84, Format.TXT)})
    return real


def test_downloads_a_book_and_says_so(downloads):
    watch = downloads.watch()

    downloads.download(84, Format.TXT)

    assert watch.updates()[-1] == Download(84, Format.TXT, DownloadState.DONE)


def test_an_unknown_book_is_refused_and_reported(downloads):
    watch = downloads.watch()

    with pytest.raises(BookUnavailable):
        downloads.check(1, Format.TXT)
    with pytest.raises(BookUnavailable):
        downloads.download(1, Format.TXT)

    assert watch.updates()[-1].state == DownloadState.FAILED


def test_done_means_the_file_is_kept(real, tmp_path):
    real.download(84, Format.TXT)

    assert (tmp_path / "84.txt").read_bytes() == b"It was alive"


def test_a_book_we_keep_is_not_fetched_again_but_still_reported(real, source):
    real.download(84, Format.TXT)
    watch = real.watch()

    real.download(84, Format.TXT)

    assert source.fetched == 1
    assert watch.updates()[-1].state == DownloadState.DONE


def test_a_failure_to_save_is_reported(source, tmp_path):
    (tmp_path / "taken").write_text("a file where the folder should be")
    files = FolderBookFiles(tmp_path / "taken")
    downloads = UnboundBooksDownloads(source, files, DownloadProgress())
    watch = downloads.watch()

    with pytest.raises(OSError):
        downloads.download(84, Format.TXT)

    assert watch.updates()[-1].state == DownloadState.FAILED


@pytest.mark.parametrize("fails", [False, True])
def test_a_second_request_waits_for_the_first_and_shares_its_fate(real, source, fails):
    source.fails = fails
    source.release.clear()

    with ThreadPoolExecutor() as threads:
        first = threads.submit(real.download, 84, Format.TXT)
        assert source.started.wait(5)
        second = threads.submit(real.download, 84, Format.TXT)
        with pytest.raises(TimeoutError):
            second.result(0.1)
        source.release.set()

    expected = DownloadFailed if fails else type(None)
    assert isinstance(first.exception(), expected)
    assert isinstance(second.exception(), expected)
    assert source.fetched == 1
