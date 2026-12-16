from typing import Annotated

from fastapi import APIRouter, Query

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.adapters.api.responses import (
    BookResponse,
    BookSummaryResponse,
    GenreResponse,
    SearchResponse,
)
from unbound_audiobooks.core.domain.book import PageNumber
from unbound_audiobooks.core.use_cases.list_genres import ListGenres
from unbound_audiobooks.core.use_cases.search_books import SearchBooks
from unbound_audiobooks.core.use_cases.view_book import ViewBook
from unbound_audiobooks.core.use_cases.view_genres import ViewGenres
from unbound_audiobooks.core.use_cases.view_popular import ViewPopular
from unbound_audiobooks.core.use_cases.view_similar import ViewSimilar


def catalog_router(
    search_books: SearchBooks,
    view_book: ViewBook,
    view_popular: ViewPopular,
    view_genres: ViewGenres,
    view_similar: ViewSimilar,
    list_genres: ListGenres,
) -> APIRouter:
    router = APIRouter(prefix="/catalog", tags=["catalog"])

    # plain functions, so that FastAPI runs the blocking work in a thread pool
    @router.get("/books")
    def search(
        q: str = "",
        genre: str | None = None,
        page: Annotated[int, Query(ge=1)] = 1,
    ) -> SearchResponse:
        result = search_books.execute(q, genre, PageNumber(page))
        return SearchResponse.from_result(result)

    @router.get("/books/{book_id}")
    def book(book_id: BookIdParam) -> BookResponse:
        found = view_book.execute(book_id)
        return BookResponse.from_book(found)

    @router.get("/books/{book_id}/similar")
    def similar(book_id: BookIdParam) -> list[GenreResponse]:
        similar_books = view_similar.execute(book_id)
        return [GenreResponse.from_books(*row) for row in similar_books.items()]

    @router.get("/popular")
    def popular() -> list[BookSummaryResponse]:
        books = view_popular.execute()
        return [BookSummaryResponse.from_book(book) for book in books]

    @router.get("/genre-names")
    def genre_names() -> list[str]:
        return list_genres.execute()

    @router.get("/genres")
    def genres() -> list[GenreResponse]:
        featured = view_genres.execute()
        return [GenreResponse.from_books(*row) for row in featured.items()]

    return router
