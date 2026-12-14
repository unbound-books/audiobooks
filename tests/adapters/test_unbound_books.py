import httpx
import pytest

from unbound_audiobooks.lib.http_client import HttpClient
from unbound_audiobooks.adapters.downloads.unbound_books import UnboundBooksSource
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed

LINK = "https://gutenberg.pglaf.org/cache/epub/84/pg84.txt"
EPUB = b"PK\x03\x04" + bytes(26) + b"mimetypeapplication/epub+zip"


def source(link=LINK, mirror=None, max_bytes=1000, catalog_status=200):
    """A source talking to a pretend catalog and mirror."""

    def respond(request: httpx.Request) -> httpx.Response:
        if request.url.host == "catalog":
            links = {} if link is None else {"txt": link, "epub": link}
            return httpx.Response(catalog_status, json={"download_links": links})
        assert request.url.host == "gutenberg.pglaf.org"
        return mirror or httpx.Response(200, content=b"It was alive")

    http = HttpClient(max_bytes=max_bytes, transport=httpx.MockTransport(respond))
    return UnboundBooksSource(http, "http://catalog")


def test_downloads_the_file_the_catalog_points_to():
    assert source().fetch(84, Format.TXT) == b"It was alive"


def test_can_tell_a_book_is_missing_without_downloading_it():
    source().check(84, Format.TXT)

    with pytest.raises(BookUnavailable):
        source(catalog_status=404).check(84, Format.TXT)


def test_reports_how_far_the_download_is():
    steps = []

    source().fetch(84, Format.TXT, lambda *step: steps.append(step))

    assert steps[-1] == (12, 12)


def test_accepts_a_real_epub():
    mirror = httpx.Response(200, content=EPUB)

    assert source(mirror=mirror).fetch(84, Format.EPUB) == EPUB


@pytest.mark.parametrize("setup", [{"catalog_status": 404}, {"link": None}])
def test_a_missing_book_or_format_is_unavailable(setup):
    with pytest.raises(BookUnavailable):
        source(**setup).fetch(84, Format.TXT)


@pytest.mark.parametrize(
    "mirror, book_format",
    [
        (httpx.Response(302, headers={"location": "http://127.0.0.1/"}), Format.TXT),
        (httpx.Response(500), Format.TXT),
        (httpx.Response(200, content=b"a" * 1001), Format.TXT),
        (httpx.Response(200, content=b"\0binary"), Format.TXT),
        (httpx.Response(200, content=b"<html>not a book</html>"), Format.EPUB),
    ],
)
def test_refuses_what_is_not_the_book(mirror, book_format):
    with pytest.raises(DownloadFailed):
        source(mirror=mirror).fetch(84, book_format)


def test_a_catalog_that_is_down_is_a_failed_download():
    with pytest.raises(DownloadFailed):
        source(catalog_status=503).fetch(84, Format.TXT)
