"""What every BookCatalog has to do."""

import httpx
import pytest

from tests.catalog_books import COOKERY, DRACULA, EMMA, PERSUASION, SAMPLE, summary
from tests.in_memory import InMemoryBookCatalog
from unbound_audiobooks.adapters.catalog.unbound_books import UnboundBooksCatalog
from unbound_audiobooks.core.domain.book import BookId, PageNumber
from unbound_audiobooks.core.domain.errors import CatalogUnavailable
from unbound_audiobooks.lib.http_client import HttpClient


def as_json(book):
    """A book the way unbound-books tells of it."""
    return {
        "id": book.id.value,
        "title": book.title,
        "authors": [{"name": name} for name in book.authors],
        "downloads": book.downloads,
        "synopsis": book.synopsis or None,
        "subjects": book.subjects,
        "genres": book.genres,
    }


def pretend_unbound_books(request: httpx.Request) -> httpx.Response:
    params = request.url.params
    if request.url.path == "/books":
        words = params.get("q", "").lower().split()
        genre = params.get("genre")
        found = [
            book
            for book in map(as_json, sorted(SAMPLE, key=lambda b: -b.downloads))
            if (genre is None or genre in book["genres"])
            and all(word in str(book).lower() for word in words)
        ]
        page, size = int(params["page"]), int(params["page_size"])
        results = found[(page - 1) * size : page * size]
        return httpx.Response(200, json={"results": results, "total": len(found)})

    book_id = int(request.url.path.rsplit("/", 1)[1])
    found = [as_json(book) for book in SAMPLE if book.id.value == book_id]
    return httpx.Response(200, json=found[0]) if found else httpx.Response(404)


def unbound_books(respond=pretend_unbound_books):
    http = HttpClient(transport=httpx.MockTransport(respond))
    return UnboundBooksCatalog(http, "http://catalog")


@pytest.fixture(params=["in_memory", "unbound_books"])
def catalog(request):
    if request.param == "in_memory":
        return InMemoryBookCatalog(*SAMPLE)
    return unbound_books()


def test_finds_a_book_with_everything_about_it(catalog):
    book = catalog.find(BookId(345))

    assert book == DRACULA


def test_an_unknown_id_gives_nothing(catalog):
    assert catalog.find(BookId(999)) is None


def test_searches(catalog):
    result = catalog.search("austen", size=10)

    assert result.books == [summary(EMMA), summary(PERSUASION)]


def test_gives_the_most_downloaded_without_text(catalog):
    result = catalog.search("  ", size=2)

    assert (result.books, result.total) == ([summary(DRACULA), summary(EMMA)], 4)


def test_keeps_to_a_genre(catalog):
    result = catalog.search(genre="Romance", size=10)

    assert result.books == [summary(EMMA), summary(PERSUASION)]


def test_gives_one_page_at_a_time(catalog):
    result = catalog.search(page=PageNumber(2), size=3)

    assert (result.books, result.total) == ([summary(COOKERY)], 4)


@pytest.mark.parametrize("status", [500, 503])
def test_says_when_the_catalog_cannot_be_asked(status):
    catalog = unbound_books(lambda request: httpx.Response(status))

    with pytest.raises(CatalogUnavailable):
        catalog.search(size=10)
