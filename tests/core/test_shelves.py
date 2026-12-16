import pytest

from tests.in_memory import InMemoryReadingShelves
from unbound_audiobooks.core.domain.book import BookId, PageNumber
from unbound_audiobooks.core.domain.shelf import Progress, ShelfEntry, Status
from unbound_audiobooks.core.use_cases.finish_book import FinishBook
from unbound_audiobooks.core.use_cases.save_progress import SaveProgress
from unbound_audiobooks.core.use_cases.start_book import StartBook
from unbound_audiobooks.core.use_cases.want_book import WantBook


@pytest.fixture
def shelves():
    return InMemoryReadingShelves()


def test_wanting_to_read_a_book_keeps_the_place(shelves):
    SaveProgress(shelves).execute(BookId(84), Progress(0.4))

    WantBook(shelves).execute(BookId(84))

    assert shelves.entries() == [ShelfEntry(BookId(84), Status.WANT, Progress(0.4))]


def test_starting_a_wanted_book_means_reading_it(shelves):
    WantBook(shelves).execute(BookId(84))

    StartBook(shelves).execute(BookId(84))

    assert shelves.entries() == [ShelfEntry(BookId(84), Status.READING)]


def test_a_finished_book_has_been_read_to_the_end(shelves):
    finished = FinishBook(shelves).execute(BookId(84))

    assert finished == ShelfEntry(BookId(84), Status.FINISHED, Progress(1))
    assert shelves.entries() == [finished]


def test_making_progress_means_reading(shelves):
    WantBook(shelves).execute(BookId(84))

    SaveProgress(shelves).execute(BookId(84), Progress(0.2))

    assert shelves.entries() == [ShelfEntry(BookId(84), Status.READING, Progress(0.2))]


@pytest.mark.parametrize("value", [-0.1, 1.1, float("nan")])
def test_progress_stays_within_the_book(value):
    with pytest.raises(ValueError):
        Progress(value)


def test_books_and_pages_are_numbered_from_one():
    with pytest.raises(ValueError):
        BookId(0)
    with pytest.raises(ValueError):
        PageNumber(0)
