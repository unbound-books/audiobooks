import pytest

from tests.epubs import BOOK
from tests.in_memory import InMemoryBookTexts
from unbound_audiobooks.adapters.downloads.folder import FolderBookFiles
from unbound_audiobooks.adapters.downloads.texts import EpubBookTexts
from unbound_audiobooks.core.domain.book import BookId, Chapter, Chapters
from unbound_audiobooks.core.domain.errors import BookUnavailable

CHAPTERS = Chapters(
    [
        Chapter("One", ["It was alive."]),
        Chapter("Two", ["Roses are red,\nviolets blue.", "The end."]),
    ]
)


@pytest.fixture(params=["memory", "epub"])
def texts(request, tmp_path):
    if request.param == "memory":
        return InMemoryBookTexts({BookId(84): CHAPTERS})
    files = FolderBookFiles(tmp_path)
    files.save(BookId(84), BOOK)
    return EpubBookTexts(files)


def test_gives_the_chapters_of_a_book_we_have(texts):
    assert texts.chapters(BookId(84)) == CHAPTERS


def test_has_nothing_of_a_book_we_do_not_have(texts):
    with pytest.raises(BookUnavailable):
        texts.chapters(BookId(1))
