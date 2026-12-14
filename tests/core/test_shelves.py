import pytest

from tests.in_memory import InMemoryReadingShelves
from unbound_audiobooks.core.domain.shelf import ShelfEntry, Status
from unbound_audiobooks.core.use_cases.finish_book import FinishBook
from unbound_audiobooks.core.use_cases.save_progress import SaveProgress
from unbound_audiobooks.core.use_cases.start_book import StartBook
from unbound_audiobooks.core.use_cases.want_book import WantBook


@pytest.fixture
def shelves():
    return InMemoryReadingShelves()


def test_wanting_to_read_a_book_keeps_the_place(shelves):
    SaveProgress(shelves).execute(84, 0.4)

    WantBook(shelves).execute(84)

    assert shelves.entries() == [ShelfEntry(84, Status.WANT, 0.4)]


def test_starting_a_wanted_book_means_reading_it(shelves):
    WantBook(shelves).execute(84)

    StartBook(shelves).execute(84)

    assert shelves.entries() == [ShelfEntry(84, Status.READING)]


def test_a_finished_book_has_been_read_to_the_end(shelves):
    finished = FinishBook(shelves).execute(84)

    assert finished == ShelfEntry(84, Status.FINISHED, 1)
    assert shelves.entries() == [finished]


def test_making_progress_means_reading(shelves):
    WantBook(shelves).execute(84)

    SaveProgress(shelves).execute(84, 0.2)

    assert shelves.entries() == [ShelfEntry(84, Status.READING, 0.2)]
