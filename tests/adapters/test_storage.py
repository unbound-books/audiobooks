import pytest

from tests.in_memory import InMemoryReadingShelves, InMemoryUserLibrary
from unbound_audiobooks.adapters.downloads.folder import FolderBookFiles
from unbound_audiobooks.adapters.library.sqlite import SqliteUserLibrary
from unbound_audiobooks.adapters.shelves.sqlite import SqliteReadingShelves
from unbound_audiobooks.lib.sqlite_client import SqliteClient
from unbound_audiobooks.core.domain.shelf import ShelfEntry, Status


@pytest.fixture
def files(tmp_path):
    return FolderBookFiles(tmp_path / "books")


@pytest.fixture(params=["memory", "sqlite"])
def library(request, tmp_path):
    if request.param == "memory":
        return InMemoryUserLibrary()
    return SqliteUserLibrary(SqliteClient(tmp_path / "library.db"))


@pytest.fixture(params=["memory", "sqlite"])
def shelves(request, tmp_path):
    if request.param == "memory":
        return InMemoryReadingShelves()
    return SqliteReadingShelves(SqliteClient(tmp_path / "library.db"))


def test_keeps_one_entry_per_book_the_latest_touched_first(shelves):
    shelves.put(ShelfEntry(84, Status.WANT))
    shelves.put(ShelfEntry(11, Status.WANT))
    shelves.put(ShelfEntry(84, Status.READING, 0.5))

    assert shelves.entries() == [
        ShelfEntry(84, Status.READING, 0.5),
        ShelfEntry(11, Status.WANT),
    ]
    assert shelves.find(84) == ShelfEntry(84, Status.READING, 0.5)


def test_removes_a_book_from_the_shelves(shelves):
    shelves.put(ShelfEntry(84, Status.WANT))

    shelves.remove(84)

    assert shelves.entries() == []
    assert shelves.find(84) is None


def test_has_only_the_files_saved(files):
    files.save(84, b"book")

    assert files.has(84)
    assert files.load(84) == b"book"
    assert not files.has(11)
    assert files.load(11) is None


def test_has_only_the_books_added_once_or_more(library):
    library.add(84)
    library.add(84)

    assert library.has(84)
    assert not library.has(11)
    assert library.books() == [84]


def test_the_folder_keeps_the_content_and_no_leftovers(tmp_path):
    FolderBookFiles(tmp_path).save(84, b"book")

    assert [p.name for p in tmp_path.iterdir()] == ["84.epub"]
    assert (tmp_path / "84.epub").read_bytes() == b"book"
