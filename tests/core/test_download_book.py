import pytest

from tests.in_memory import InMemoryBookDownloads, InMemoryUserLibrary
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.use_cases.download_book import DownloadBook


@pytest.fixture
def downloads():
    return InMemoryBookDownloads({(84, Format.TXT)})


@pytest.fixture
def library():
    return InMemoryUserLibrary()


@pytest.fixture
def download_book(downloads, library):
    return DownloadBook(downloads, library)


def test_keeps_the_book_and_gives_it_to_the_user(download_book, downloads, library):
    download_book.execute(84, Format.TXT)

    assert downloads.kept == {(84, Format.TXT)}
    assert library.has(84, Format.TXT)


def test_nothing_is_recorded_when_the_book_cannot_be_had(download_book, library):
    with pytest.raises(BookUnavailable):
        download_book.execute(84, Format.EPUB)

    assert not library.has(84, Format.EPUB)
