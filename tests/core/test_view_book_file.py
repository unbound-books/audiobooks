import pytest

from tests.in_memory import InMemoryBookArchive
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.book_file import BookFile
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.use_cases.list_book_files import ListBookFiles
from unbound_audiobooks.core.use_cases.view_book_file import ViewBookFile

FIGURE = BookFile(b"figure", "image/png")


@pytest.fixture
def archive():
    return InMemoryBookArchive({BookId(84): {"a/figure.png": FIGURE}})


def test_shows_a_file_by_its_path(archive):
    assert ViewBookFile(archive).execute(BookId(84), "a/figure.png") == FIGURE


def test_lists_the_files_with_their_sizes(archive):
    assert ListBookFiles(archive).execute(BookId(84)) == {"a/figure.png": 6}


def test_there_are_no_other_files(archive):
    with pytest.raises(BookUnavailable):
        ViewBookFile(archive).execute(BookId(84), "b.png")
