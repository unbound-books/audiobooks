from typing import Annotated

from fastapi import APIRouter, Path
from pydantic import BaseModel

from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_contents import ViewContents

BookId = Annotated[int, Path(ge=1, lt=2**63)]


class ContentsEntryResponse(BaseModel):
    number: int
    title: str
    # in characters
    length: int


class ChapterResponse(BaseModel):
    number: int
    title: str
    paragraphs: list[str]


def reading_router(
    view_contents: ViewContents, read_chapter: ReadChapter
) -> APIRouter:
    router = APIRouter(prefix="/books/{book_id}", tags=["reading"])

    @router.get("/contents")
    def contents(book_id: BookId) -> list[ContentsEntryResponse]:
        return [
            ContentsEntryResponse(
                number=number, title=chapter.title, length=chapter.length
            )
            for number, chapter in enumerate(view_contents.execute(book_id), start=1)
        ]

    @router.get("/chapters/{number}")
    def chapter(book_id: BookId, number: int) -> ChapterResponse:
        found = read_chapter.execute(book_id, number)
        return ChapterResponse(
            number=number, title=found.title, paragraphs=found.paragraphs
        )

    return router
