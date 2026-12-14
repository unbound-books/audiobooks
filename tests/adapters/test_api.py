from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryBookFiles, InMemoryBookSource, InMemoryUserLibrary
from unbound_audiobooks.adapters.api.downloads import (
    add_error_handlers,
    downloads_router,
)
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.use_cases.download_book import DownloadBook


def client() -> TestClient:
    source = InMemoryBookSource({(84, Format.TXT): b"It was alive"})
    app = FastAPI()
    app.include_router(
        downloads_router(
            DownloadBook(source, InMemoryBookFiles(), InMemoryUserLibrary())
        )
    )
    add_error_handlers(app)
    return TestClient(app)


def test_downloads_a_book():
    response = client().post("/books/84/download", json={"format": "txt"})

    assert response.status_code == 204


def test_an_unknown_book_is_not_found():
    response = client().post("/books/1/download", json={"format": "txt"})

    assert response.status_code == 404


def test_only_takes_an_id_and_a_known_format():
    assert client().post("/books/84/download", json={"format": "pdf"}).status_code == 422
    assert client().post("/books/0/download", json={"format": "txt"}).status_code == 422
