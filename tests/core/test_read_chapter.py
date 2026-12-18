import pytest

from tests.in_memory import InMemoryBookTexts
from unbound_audiobooks.core.domain.book import (
    BookId,
    Chapter,
    ChapterNumber,
    Chapters,
    Paragraph,
)
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter


@pytest.fixture
def read_chapter():
    return ReadChapter(
        InMemoryBookTexts(
            {
                BookId(84): Chapters(
                    [Chapter("One", [Paragraph("a")]), Chapter("Two", [Paragraph("b")])]
                )
            }
        )
    )


def test_reads_a_chapter_by_its_number(read_chapter):
    assert read_chapter.execute(BookId(84), ChapterNumber(2)).title == "Two"


def test_there_are_no_other_chapters(read_chapter):
    with pytest.raises(BookUnavailable):
        read_chapter.execute(BookId(84), ChapterNumber(3))


def test_there_is_no_chapter_before_the_first():
    with pytest.raises(ValueError):
        ChapterNumber(0)
