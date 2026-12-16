from fastapi import APIRouter

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.adapters.api.responses import (
    ChapterResponse,
    ContentsEntryResponse,
)
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_contents import ViewContents


def reading_router(view_contents: ViewContents, read_chapter: ReadChapter) -> APIRouter:
    router = APIRouter(prefix="/books/{book_id}", tags=["reading"])

    @router.get("/contents")
    def contents(book_id: BookIdParam) -> list[ContentsEntryResponse]:
        chapters = view_contents.execute(book_id)
        return [
            ContentsEntryResponse.from_chapter(number, chapter)
            for number, chapter in enumerate(chapters, start=1)
        ]

    @router.get("/chapters/{number}")
    def chapter(book_id: BookIdParam, number: int) -> ChapterResponse:
        found = read_chapter.execute(book_id, number)
        return ChapterResponse.from_chapter(number, found)

    return router
