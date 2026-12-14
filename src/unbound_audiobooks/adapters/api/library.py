from dataclasses import asdict

from fastapi import APIRouter
from pydantic import BaseModel

from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.use_cases.view_library import ViewLibrary


class LibraryBookResponse(BaseModel):
    book_id: int
    format: Format


def library_router(view_library: ViewLibrary) -> APIRouter:
    router = APIRouter(tags=["library"])

    @router.get("/library")
    def library() -> list[LibraryBookResponse]:
        return [LibraryBookResponse(**asdict(book)) for book in view_library.execute()]

    return router
