from fastapi import APIRouter

from unbound_audiobooks.adapters.api.responses import LibraryBookResponse
from unbound_audiobooks.core.use_cases.view_library import ViewLibrary


def library_router(view_library: ViewLibrary) -> APIRouter:
    router = APIRouter(tags=["library"])

    @router.get("/library")
    def library() -> list[LibraryBookResponse]:
        book_ids = view_library.execute()
        return [LibraryBookResponse.from_id(book_id) for book_id in book_ids]

    return router
