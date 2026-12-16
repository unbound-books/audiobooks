import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryBookTexts
from unbound_audiobooks.adapters.api.downloads import add_error_handlers
from unbound_audiobooks.adapters.api.reading import reading_router
from unbound_audiobooks.core.domain.book import BookId, Chapter
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_contents import ViewContents


@pytest.fixture
def client():
    texts = InMemoryBookTexts({BookId(84): [Chapter("One", ["It was", "alive."])]})
    app = FastAPI()
    app.include_router(reading_router(ViewContents(texts), ReadChapter(texts)))
    add_error_handlers(app)
    return TestClient(app)


def test_lists_the_chapters_and_reads_one(client):
    assert client.get("/books/84/contents").json() == [
        {"number": 1, "title": "One", "length": 12}
    ]
    assert client.get("/books/84/chapters/1").json() == {
        "number": 1,
        "title": "One",
        "paragraphs": ["It was", "alive."],
    }


def test_what_we_do_not_have_is_not_found(client):
    assert client.get("/books/1/contents").status_code == 404
    assert client.get("/books/84/chapters/2").status_code == 404
