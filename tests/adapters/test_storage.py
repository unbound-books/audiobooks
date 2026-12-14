import pytest

from tests.in_memory import InMemoryBookFiles, InMemoryUserLibrary
from unbound_audiobooks.adapters.files.folder import FolderBookFiles
from unbound_audiobooks.adapters.library.sqlite import SqliteUserLibrary
from unbound_audiobooks.adapters.library.sqlite_client import SqliteClient
from unbound_audiobooks.core.domain.book import Format


@pytest.fixture(params=["memory", "folder"])
def files(request, tmp_path):
    if request.param == "memory":
        return InMemoryBookFiles()
    return FolderBookFiles(tmp_path / "books")


@pytest.fixture(params=["memory", "sqlite"])
def library(request, tmp_path):
    if request.param == "memory":
        return InMemoryUserLibrary()
    return SqliteUserLibrary(SqliteClient(tmp_path / "library.db"))


def test_has_only_the_files_saved(files):
    files.save(84, Format.TXT, b"text")

    assert files.has(84, Format.TXT)
    assert not files.has(84, Format.EPUB)


def test_has_only_the_books_added_once_or_more(library):
    library.add(84, Format.TXT)
    library.add(84, Format.TXT)

    assert library.has(84, Format.TXT)
    assert not library.has(84, Format.EPUB)


def test_the_folder_keeps_the_content_and_no_leftovers(tmp_path):
    FolderBookFiles(tmp_path).save(84, Format.TXT, b"text")

    assert [p.name for p in tmp_path.iterdir()] == ["84.txt"]
    assert (tmp_path / "84.txt").read_bytes() == b"text"
