from fastapi import APIRouter, Response
from pydantic import BaseModel, Field

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.adapters.api.responses import ShelfEntryResponse
from unbound_audiobooks.core.domain.shelf import Progress, Status
from unbound_audiobooks.core.use_cases.finish_book import FinishBook
from unbound_audiobooks.core.use_cases.remove_from_shelves import RemoveFromShelves
from unbound_audiobooks.core.use_cases.save_progress import SaveProgress
from unbound_audiobooks.core.use_cases.start_book import StartBook
from unbound_audiobooks.core.use_cases.view_shelves import ViewShelves
from unbound_audiobooks.core.use_cases.want_book import WantBook


class StatusRequest(BaseModel):
    status: Status


class ProgressRequest(BaseModel):
    progress: float = Field(ge=0, le=1)


def shelves_router(
    view_shelves: ViewShelves,
    want_book: WantBook,
    start_book: StartBook,
    finish_book: FinishBook,
    save_progress: SaveProgress,
    remove_from_shelves: RemoveFromShelves,
) -> APIRouter:
    router = APIRouter(prefix="/shelves", tags=["shelves"])
    # what moving a book to each shelf means
    moves = {
        Status.WANT: want_book,
        Status.READING: start_book,
        Status.FINISHED: finish_book,
    }

    @router.get("")
    def shelves() -> list[ShelfEntryResponse]:
        return [
            ShelfEntryResponse.from_entry(entry) for entry in view_shelves.execute()
        ]

    @router.put("/{book_id}/status")
    def status(book_id: BookIdParam, request: StatusRequest) -> ShelfEntryResponse:
        entry = moves[request.status].execute(book_id)
        return ShelfEntryResponse.from_entry(entry)

    @router.put("/{book_id}/progress")
    def progress(book_id: BookIdParam, request: ProgressRequest) -> ShelfEntryResponse:
        entry = save_progress.execute(book_id, Progress(request.progress))
        return ShelfEntryResponse.from_entry(entry)

    @router.delete("/{book_id}", status_code=204, response_class=Response)
    def remove(book_id: BookIdParam) -> None:
        remove_from_shelves.execute(book_id)

    return router
