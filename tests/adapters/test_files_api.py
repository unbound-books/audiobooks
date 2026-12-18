import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryBookArchive
from unbound_audiobooks.adapters.api.downloads import add_error_handlers
from unbound_audiobooks.adapters.api.files import files_router
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.book_file import BookFile
from unbound_audiobooks.core.use_cases.list_book_files import ListBookFiles
from unbound_audiobooks.core.use_cases.view_book_file import ViewBookFile


@pytest.fixture
def client():
    archive = InMemoryBookArchive(
        {BookId(84): {"OEBPS/art/figure.png": BookFile(b"figure", "image/png")}}
    )
    app = FastAPI()
    app.include_router(files_router(ListBookFiles(archive), ViewBookFile(archive)))
    add_error_handlers(app)
    return TestClient(app)


def test_lists_the_files_with_their_sizes(client):
    assert client.get("/books/84/files").json() == {"OEBPS/art/figure.png": 6}


def test_gives_a_file_wherever_it_is_in_the_book(client):
    response = client.get("/books/84/files/OEBPS/art/figure.png")

    assert response.content == b"figure"
    assert response.headers["content-type"] == "image/png"


def test_a_file_may_be_kept_for_a_while_and_cannot_run_script_from_here(client):
    headers = client.get("/books/84/files/OEBPS/art/figure.png").headers

    assert headers["cache-control"] == "max-age=86400"
    assert headers["content-security-policy"] == "sandbox"
    assert headers["x-content-type-options"] == "nosniff"


def test_what_we_do_not_have_is_not_found(client):
    assert client.get("/books/84/files/OEBPS/other.png").status_code == 404
    assert client.get("/books/1/files/OEBPS/art/figure.png").status_code == 404
    assert client.get("/books/1/files").status_code == 404
