import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from unbound_audiobooks.adapters.api.catalog import catalog_router
from unbound_audiobooks.adapters.api.downloads import add_error_handlers
from unbound_audiobooks.core.use_cases.list_genres import ListGenres
from unbound_audiobooks.core.use_cases.search_books import SearchBooks
from unbound_audiobooks.core.use_cases.view_book import ViewBook
from unbound_audiobooks.core.use_cases.view_genres import ViewGenres
from unbound_audiobooks.core.use_cases.view_popular import ViewPopular
from unbound_audiobooks.core.use_cases.view_similar import ViewSimilar
from tests.catalog_books import SAMPLE
from tests.in_memory import InMemoryBookCatalog


@pytest.fixture
def client():
    catalog = InMemoryBookCatalog(*SAMPLE)
    app = FastAPI()
    app.include_router(
        catalog_router(
            SearchBooks(catalog),
            ViewBook(catalog),
            ViewPopular(catalog),
            ViewGenres(catalog),
            ViewSimilar(catalog),
            ListGenres(),
        )
    )
    add_error_handlers(app)
    return TestClient(app)


def test_searches(client):
    body = client.get("/catalog/books", params={"q": "austen", "genre": "Romance"}).json()

    assert body["total"] == 2
    assert body["books"][0] == {
        "id": 158,
        "title": "Emma",
        "authors": ["Austen, Jane"],
        "downloads": 300,
        "genres": ["Novels", "Romance"],
    }


def test_gets_a_book(client):
    body = client.get("/catalog/books/158").json()

    assert (body["genres"], body["synopsis"]) == (["Novels", "Romance"], "A matchmaker.")


def test_lists_popular_genres_and_similar(client):
    assert client.get("/catalog/popular").json()[0]["id"] == 345
    assert client.get("/catalog/genres").json()[0]["genre"] == "Novels"
    similar = client.get("/catalog/books/158/similar").json()
    assert [row["genre"] for row in similar] == ["Novels", "Romance"]


def test_lists_every_genre_the_featured_ones_first(client):
    names = client.get("/catalog/genre-names").json()

    assert len(names) == 12
    assert names[:6] == [row["genre"] for row in client.get("/catalog/genres").json()]


def test_refuses_what_it_does_not_know(client):
    assert client.get("/catalog/books/999").status_code == 404
    assert client.get("/catalog/books", params={"page": 0}).status_code == 422
