import io

import pytest

from tests.epubs import make_epub
from unbound_audiobooks.lib.epub import EpubError, list_files, read_file


def test_lists_the_files_of_a_book_with_their_sizes():
    book = make_epub([], images=("a.jpg",))

    files = list_files(io.BytesIO(book))

    assert files["OEBPS/a.jpg"] == len(b"not really a picture")
    assert "META-INF/container.xml" in files


def test_reads_a_file_by_its_path_and_knows_its_kind_from_the_book():
    book = make_epub(["<p>text</p>"], images=("a.svg",))

    assert read_file(io.BytesIO(book), "OEBPS/a.svg").media_type == "image/svg+xml"
    assert read_file(io.BytesIO(book), "OEBPS/0.xhtml").media_type == "application/xhtml+xml"
    assert read_file(io.BytesIO(book), "OEBPS/nothing.jpg") is None


def test_a_file_outside_the_list_is_known_by_its_name():
    book = make_epub([])

    assert read_file(io.BytesIO(book), "META-INF/container.xml").media_type == "application/xml"


def test_refuses_what_is_not_an_epub():
    with pytest.raises(EpubError):
        list_files(io.BytesIO(b"just text"))
    with pytest.raises(EpubError):
        read_file(io.BytesIO(b"just text"), "a")
