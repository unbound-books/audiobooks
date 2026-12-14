import pytest

from tests.in_memory import InMemoryBookFiles, InMemoryBookSource, InMemoryUserLibrary
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.use_cases.download_book import DownloadBook


@pytest.fixture
def source():
    return InMemoryBookSource()


@pytest.fixture
def files():
    return InMemoryBookFiles()


@pytest.fixture
def library():
    return InMemoryUserLibrary()


@pytest.fixture
def download_book(source, files, library):
    return DownloadBook(source, files, library)


def test_keeps_the_book_and_gives_it_to_the_user(download_book, source, files, library):
    source.books[84, Format.TXT] = b"It was alive"

    download_book.execute(84, Format.TXT)

    assert files.files == {(84, Format.TXT): b"It was alive"}
    assert library.has(84, Format.TXT)


def test_a_book_we_already_have_is_not_fetched_again_but_still_given_to_the_user(
    download_book, files, library
):
    files.save(84, Format.TXT, b"kept")

    download_book.execute(84, Format.TXT)

    assert files.files == {(84, Format.TXT): b"kept"}
    assert library.has(84, Format.TXT)


def test_nothing_is_recorded_when_the_book_cannot_be_had(download_book, files, library):
    with pytest.raises(BookUnavailable):
        download_book.execute(84, Format.EPUB)

    assert not files.files
    assert not library.has(84, Format.EPUB)
