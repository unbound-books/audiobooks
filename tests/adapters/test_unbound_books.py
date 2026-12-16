import httpx
import pytest

from unbound_audiobooks.adapters.downloads.unbound_books import UnboundBooksSource
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed
from unbound_audiobooks.lib.http_client import HttpClient

LINK = "https://gutenberg.pglaf.org/cache/epub/84/pg84.epub"
EPUB = b"PK\x03\x04" + bytes(26) + b"mimetypeapplication/epub+zip"


def source(link=LINK, mirror=None, max_bytes=1000, catalog_status=200):
    """A source talking to a pretend catalog and mirror."""

    def respond(request: httpx.Request) -> httpx.Response:
        if request.url.host == "catalog":
            links = {} if link is None else {"epub": link}
            return httpx.Response(catalog_status, json={"download_links": links})
        assert request.url.host == "gutenberg.pglaf.org"
        return mirror or httpx.Response(200, content=EPUB)

    http = HttpClient(max_bytes=max_bytes, transport=httpx.MockTransport(respond))
    return UnboundBooksSource(http, "http://catalog")


def test_downloads_the_file_the_catalog_points_to():
    assert source().fetch(BookId(84)) == EPUB


def test_can_tell_a_book_is_missing_without_downloading_it():
    source().check(BookId(84))

    with pytest.raises(BookUnavailable):
        source(catalog_status=404).check(BookId(84))


def test_reports_how_far_the_download_is():
    steps = []

    source().fetch(BookId(84), lambda *step: steps.append(step))

    assert steps[-1] == (len(EPUB), len(EPUB))


@pytest.mark.parametrize("setup", [{"catalog_status": 404}, {"link": None}])
def test_a_book_without_an_epub_is_unavailable(setup):
    with pytest.raises(BookUnavailable):
        source(**setup).fetch(BookId(84))


@pytest.mark.parametrize(
    "mirror",
    [
        httpx.Response(302, headers={"location": "http://127.0.0.1/"}),
        httpx.Response(500),
        httpx.Response(200, content=b"a" * 1001),
        httpx.Response(200, content=b"<html>not a book</html>"),
    ],
)
def test_refuses_what_is_not_the_book(mirror):
    with pytest.raises(DownloadFailed):
        source(mirror=mirror).fetch(BookId(84))


def test_a_catalog_that_is_down_is_a_failed_download():
    with pytest.raises(DownloadFailed):
        source(catalog_status=503).fetch(BookId(84))
