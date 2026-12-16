from typing import Annotated

from fastapi import APIRouter, Depends, Path

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.adapters.api.responses import (
    ChapterResponse,
    ContentsEntryResponse,
)
from unbound_audiobooks.core.domain.book import ChapterNumber
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_contents import ViewContents


def _chapter_number(number: Annotated[int, Path(ge=1)]) -> ChapterNumber:
    return ChapterNumber(number)


ChapterNumberParam = Annotated[ChapterNumber, Depends(_chapter_number)]


def reading_router(view_contents: ViewContents, read_chapter: ReadChapter) -> APIRouter:
    router = APIRouter(prefix="/books/{book_id}", tags=["reading"])

    @router.get("/contents")
    def contents(book_id: BookIdParam) -> list[ContentsEntryResponse]:
        chapters = view_contents.execute(book_id)
        return [
            ContentsEntryResponse.from_chapter(number, chapter)
            for number, chapter in chapters.numbered()
        ]

    @router.get("/chapters/{number}")
    def chapter(book_id: BookIdParam, number: ChapterNumberParam) -> ChapterResponse:
        found = read_chapter.execute(book_id, number)
        return ChapterResponse.from_chapter(number, found)

    return router
