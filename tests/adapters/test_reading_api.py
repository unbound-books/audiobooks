import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryBookPictures, InMemoryBookTexts
from unbound_audiobooks.adapters.api.downloads import add_error_handlers
from unbound_audiobooks.adapters.api.reading import reading_router
from unbound_audiobooks.core.domain.book import (
    BookId,
    Chapter,
    Chapters,
    Paragraph,
    Picture,
)
from unbound_audiobooks.core.domain.picture import Image, PictureNumber
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_contents import ViewContents
from unbound_audiobooks.core.use_cases.view_picture import ViewPicture


@pytest.fixture
def client():
    chapters = Chapters(
        [
            Chapter(
                "One",
                [Paragraph("It was"), Picture(PictureNumber(2)), Paragraph("alive.")],
            )
        ]
    )
    texts = InMemoryBookTexts({BookId(84): chapters})
    figure = Image(b"figure", "image/png")
    pictures = InMemoryBookPictures({(BookId(84), PictureNumber(2)): figure})
    app = FastAPI()
    app.include_router(
        reading_router(ViewContents(texts), ReadChapter(texts), ViewPicture(pictures))
    )
    add_error_handlers(app)
    return TestClient(app)


def test_lists_the_chapters_and_reads_one(client):
    assert client.get("/books/84/contents").json() == [
        {"number": 1, "title": "One", "length": 12}
    ]
    assert client.get("/books/84/chapters/1").json() == {
        "number": 1,
        "title": "One",
        "blocks": [
            {"type": "paragraph", "text": "It was"},
            {"type": "picture", "link": "/books/84/pictures/2"},
            {"type": "paragraph", "text": "alive."},
        ],
    }


def test_the_link_of_a_picture_leads_to_it(client):
    link = client.get("/books/84/chapters/1").json()["blocks"][1]["link"]

    response = client.get(link)

    assert response.content == b"figure"
    assert response.headers["content-type"] == "image/png"


def test_a_picture_may_be_kept_for_a_while_and_is_not_second_guessed(client):
    headers = client.get("/books/84/pictures/2").headers

    assert headers["cache-control"] == "max-age=86400"
    assert headers["x-content-type-options"] == "nosniff"


def test_what_we_do_not_have_is_not_found(client):
    assert client.get("/books/1/contents").status_code == 404
    assert client.get("/books/84/chapters/2").status_code == 404
    assert client.get("/books/84/pictures/1").status_code == 404
    assert client.get("/books/1/pictures/2").status_code == 404


def test_there_is_no_chapter_or_picture_zero(client):
    assert client.get("/books/84/chapters/0").status_code == 422
    assert client.get("/books/84/pictures/0").status_code == 422
