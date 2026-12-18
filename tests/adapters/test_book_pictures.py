import pytest

from tests.epubs import BOOK
from tests.in_memory import InMemoryBookPictures
from unbound_audiobooks.adapters.books.folder import FolderBookFiles
from unbound_audiobooks.adapters.books.epub_books import EpubBooks
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.domain.picture import Image, PictureNumber

FIGURE = Image(b"not really a picture", "image/jpeg")


@pytest.fixture(params=["memory", "epub"])
def pictures(request, tmp_path):
    if request.param == "memory":
        return InMemoryBookPictures({(BookId(84), PictureNumber(1)): FIGURE})
    files = FolderBookFiles(tmp_path)
    files.save(BookId(84), BOOK)
    return EpubBooks(files)


def test_gives_a_picture_of_a_book_we_have(pictures):
    assert pictures.picture(BookId(84), PictureNumber(1)) == FIGURE


def test_has_no_picture_the_book_does_not_have(pictures):
    with pytest.raises(BookUnavailable):
        pictures.picture(BookId(84), PictureNumber(2))


def test_has_nothing_of_a_book_we_do_not_have(pictures):
    with pytest.raises(BookUnavailable):
        pictures.picture(BookId(1), PictureNumber(1))
