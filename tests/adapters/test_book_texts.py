import pytest

from tests.epubs import BOOK
from tests.in_memory import InMemoryBookTexts
from unbound_audiobooks.adapters.books.folder import FolderBookFiles
from unbound_audiobooks.adapters.books.epub_books import EpubBooks
from unbound_audiobooks.core.domain.book import (
    BookId,
    Chapter,
    Chapters,
    Paragraph,
    Picture,
)
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.domain.picture import PictureNumber

CHAPTERS = Chapters(
    [
        Chapter("One", [Paragraph("It was alive.")]),
        Chapter(
            "Two",
            [
                Paragraph("Roses are red,\nviolets blue."),
                Picture(PictureNumber(1)),
                Paragraph("The end."),
            ],
        ),
    ]
)


@pytest.fixture(params=["memory", "epub"])
def texts(request, tmp_path):
    if request.param == "memory":
        return InMemoryBookTexts({BookId(84): CHAPTERS})
    files = FolderBookFiles(tmp_path)
    files.save(BookId(84), BOOK)
    return EpubBooks(files)


def test_gives_the_chapters_of_a_book_we_have(texts):
    assert texts.chapters(BookId(84)) == CHAPTERS


def test_has_nothing_of_a_book_we_do_not_have(texts):
    with pytest.raises(BookUnavailable):
        texts.chapters(BookId(1))
