from typing import Annotated

from fastapi import APIRouter, Depends, Path, Request, Response

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.adapters.api.responses import (
    ChapterResponse,
    ContentsEntryResponse,
)
from unbound_audiobooks.core.domain.book import ChapterNumber, Picture
from unbound_audiobooks.core.domain.picture import PictureNumber
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_contents import ViewContents
from unbound_audiobooks.core.use_cases.view_picture import ViewPicture

# a book's pictures don't change, so a browser may keep them for a day
PICTURE_CACHE = "max-age=86400"


def _chapter_number(number: Annotated[int, Path(ge=1)]) -> ChapterNumber:
    return ChapterNumber(number)


ChapterNumberParam = Annotated[ChapterNumber, Depends(_chapter_number)]


def _picture_number(number: Annotated[int, Path(ge=1)]) -> PictureNumber:
    return PictureNumber(number)


PictureNumberParam = Annotated[PictureNumber, Depends(_picture_number)]


def reading_router(
    view_contents: ViewContents,
    read_chapter: ReadChapter,
    view_picture: ViewPicture,
) -> APIRouter:
    router = APIRouter(prefix="/books/{book_id}", tags=["reading"])

    @router.get("/contents")
    def contents(book_id: BookIdParam) -> list[ContentsEntryResponse]:
        chapters = view_contents.execute(book_id)
        return [
            ContentsEntryResponse.from_chapter(number, chapter)
            for number, chapter in chapters.numbered()
        ]

    @router.get("/chapters/{number}")
    def chapter(
        request: Request, book_id: BookIdParam, number: ChapterNumberParam
    ) -> ChapterResponse:
        found = read_chapter.execute(book_id, number)

        def link_to(picture: Picture) -> str:
            # a path, so that it holds wherever the app is reached from
            return str(
                request.app.url_path_for(
                    "picture", book_id=book_id.value, number=picture.number.value
                )
            )

        return ChapterResponse.from_chapter(number, found, link_to)

    @router.get("/pictures/{number}", response_class=Response)
    def picture(book_id: BookIdParam, number: PictureNumberParam) -> Response:
        image = view_picture.execute(book_id, number)
        return Response(
            image.content,
            media_type=image.media_type,
            headers={
                "Cache-Control": PICTURE_CACHE,
                # a browser may not take the file for anything but an image
                "X-Content-Type-Options": "nosniff",
            },
        )

    return router
