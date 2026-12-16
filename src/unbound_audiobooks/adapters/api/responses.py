"""What the API answers with, and how it is made from the domain."""

from dataclasses import asdict
from typing import Self

from pydantic import BaseModel

from unbound_audiobooks.core.domain.book import (
    BookId,
    BookSummary,
    Chapter,
    ChapterNumber,
    SearchResult,
)
from unbound_audiobooks.core.domain.download import Download, DownloadState
from unbound_audiobooks.core.domain.shelf import ShelfEntry, Status


class BookSummaryResponse(BaseModel):
    id: int
    title: str
    authors: list[str]
    downloads: int
    genres: list[str]

    @classmethod
    def from_book(cls, book: BookSummary) -> Self:
        return cls(**{**asdict(book), "id": book.id.value})


class BookResponse(BookSummaryResponse):
    synopsis: str
    subjects: list[str]


class SearchResponse(BaseModel):
    books: list[BookSummaryResponse]
    total: int

    @classmethod
    def from_result(cls, result: SearchResult) -> Self:
        books = [BookSummaryResponse.from_book(book) for book in result.books]
        return cls(books=books, total=result.total)


class GenreResponse(BaseModel):
    genre: str
    books: list[BookSummaryResponse]

    @classmethod
    def from_books(cls, genre: str, books: list[BookSummary]) -> Self:
        summaries = [BookSummaryResponse.from_book(book) for book in books]
        return cls(genre=genre, books=summaries)


class ContentsEntryResponse(BaseModel):
    number: int
    title: str
    # in characters
    length: int

    @classmethod
    def from_chapter(cls, number: ChapterNumber, chapter: Chapter) -> Self:
        return cls(number=number.value, title=chapter.title, length=chapter.length)


class ChapterResponse(BaseModel):
    number: int
    title: str
    paragraphs: list[str]

    @classmethod
    def from_chapter(cls, number: ChapterNumber, chapter: Chapter) -> Self:
        return cls(number=number.value, title=chapter.title, paragraphs=chapter.paragraphs)


class LibraryBookResponse(BaseModel):
    book_id: int

    @classmethod
    def from_id(cls, book_id: BookId) -> Self:
        return cls(book_id=book_id.value)


class ShelfEntryResponse(BaseModel):
    book_id: int
    status: Status
    progress: float

    @classmethod
    def from_entry(cls, entry: ShelfEntry) -> Self:
        return cls(
            book_id=entry.book_id.value,
            status=entry.status,
            progress=entry.progress.value,
        )


class DownloadEvent(BaseModel):
    book_id: int
    state: DownloadState
    received: int
    total: int | None
    error: str | None

    @classmethod
    def from_download(cls, download: Download) -> Self:
        return cls(**{**asdict(download), "book_id": download.book_id.value})
