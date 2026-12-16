import pytest

from tests.in_memory import InMemoryBookTexts
from unbound_audiobooks.core.domain.book import BookId, Chapter
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter


@pytest.fixture
def read_chapter():
    return ReadChapter(
        InMemoryBookTexts({BookId(84): [Chapter("One", ["a"]), Chapter("Two", ["b"])]})
    )


def test_reads_a_chapter_by_its_number(read_chapter):
    assert read_chapter.execute(BookId(84), 2).title == "Two"


@pytest.mark.parametrize("number", [0, 3])
def test_there_are_no_other_chapters(read_chapter, number):
    with pytest.raises(BookUnavailable):
        read_chapter.execute(BookId(84), number)
