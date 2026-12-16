"""The catalog as unbound-books has it."""

from typing import Any
from urllib.parse import urlencode

from unbound_audiobooks.core.domain.book import (
    FIRST_PAGE,
    Book,
    BookId,
    BookSummary,
    PageNumber,
    SearchResult,
)
from unbound_audiobooks.core.domain.errors import CatalogUnavailable
from unbound_audiobooks.lib.http_client import HttpClient, HttpError


class UnboundBooksCatalog:
    def __init__(self, http: HttpClient, catalog_url: str):
        self._http = http
        self._catalog_url = catalog_url.rstrip("/")

    def find(self, book_id: BookId) -> Book | None:
        book = self._get(f"/books/{book_id}")
        return None if book is None else _to_book(book)

    def search(
        self,
        text: str = "",
        genre: str | None = None,
        page: PageNumber = FIRST_PAGE,
        *,
        size: int,
    ) -> SearchResult:
        parameters: dict[str, str | int] = {"page": page.value, "page_size": size}
        if text.strip():
            parameters["q"] = text.strip()
        if genre:
            parameters["genre"] = genre

        found = self._get(f"/books?{urlencode(parameters)}")
        books = [BookSummary(**_summary(book)) for book in found["results"]]

        return SearchResult(books, found["total"])

    def _get(self, path: str) -> Any | None:
        try:
            return self._http.get_json(f"{self._catalog_url}{path}")
        except HttpError as error:
            raise CatalogUnavailable("The catalog could not be reached") from error


def _summary(book: dict) -> dict:
    return {
        "id": BookId(book["id"]),
        "title": book["title"],
        "authors": [author["name"] for author in book["authors"]],
        "downloads": book["downloads"],
        "genres": book["genres"],
    }


def _to_book(book: dict) -> Book:
    return Book(
        **_summary(book),
        synopsis=book["synopsis"] or "",
        subjects=book["subjects"],
    )
