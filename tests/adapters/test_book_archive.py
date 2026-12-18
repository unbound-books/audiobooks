import pytest

from tests.epubs import BOOK
from tests.in_memory import InMemoryBookArchive
from unbound_audiobooks.adapters.books.epub_book_archive import EpubBookArchive
from unbound_audiobooks.adapters.books.folder import FolderBookFiles
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.book_file import BookFile
from unbound_audiobooks.core.domain.errors import BookUnavailable

FIGURE = BookFile(b"not really a picture", "image/jpeg")


@pytest.fixture(params=["memory", "epub"])
def archive(request, tmp_path):
    if request.param == "memory":
        return InMemoryBookArchive({BookId(84): {"OEBPS/figure.jpg": FIGURE}})
    files = FolderBookFiles(tmp_path)
    files.save(BookId(84), BOOK)
    return EpubBookArchive(files)


def test_gives_a_file_of_a_book_we_have(archive):
    assert archive.file(BookId(84), "OEBPS/figure.jpg") == FIGURE


def test_knows_the_size_of_the_files(archive):
    assert archive.sizes(BookId(84))["OEBPS/figure.jpg"] == len(FIGURE.content)


def test_has_no_file_the_book_does_not_have(archive):
    with pytest.raises(BookUnavailable):
        archive.file(BookId(84), "OEBPS/other.jpg")


def test_has_nothing_of_a_book_we_do_not_have(archive):
    with pytest.raises(BookUnavailable):
        archive.file(BookId(1), "OEBPS/figure.jpg")
    with pytest.raises(BookUnavailable):
        archive.sizes(BookId(1))


def test_the_book_says_what_kind_of_file_a_page_is(tmp_path):
    files = FolderBookFiles(tmp_path)
    files.save(BookId(84), BOOK)

    page = EpubBookArchive(files).file(BookId(84), "OEBPS/0.xhtml")

    assert page.media_type == "application/xhtml+xml"
