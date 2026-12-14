from fastapi import APIRouter
from pydantic import BaseModel

from unbound_audiobooks.core.use_cases.view_library import ViewLibrary


class LibraryBookResponse(BaseModel):
    book_id: int


def library_router(view_library: ViewLibrary) -> APIRouter:
    router = APIRouter(tags=["library"])

    @router.get("/library")
    def library() -> list[LibraryBookResponse]:
        return [LibraryBookResponse(book_id=book_id) for book_id in view_library.execute()]

    return router
