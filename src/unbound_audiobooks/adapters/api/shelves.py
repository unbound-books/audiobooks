from dataclasses import asdict
from typing import Annotated

from fastapi import APIRouter, Path, Response
from pydantic import BaseModel, Field

from unbound_audiobooks.core.domain.shelf import ShelfEntry, Status
from unbound_audiobooks.core.use_cases.finish_book import FinishBook
from unbound_audiobooks.core.use_cases.start_book import StartBook
from unbound_audiobooks.core.use_cases.want_book import WantBook
from unbound_audiobooks.core.use_cases.remove_from_shelves import RemoveFromShelves
from unbound_audiobooks.core.use_cases.save_progress import SaveProgress
from unbound_audiobooks.core.use_cases.view_shelves import ViewShelves

BookId = Annotated[int, Path(ge=1, lt=2**63)]


class StatusRequest(BaseModel):
    status: Status


class ProgressRequest(BaseModel):
    progress: float = Field(ge=0, le=1)


class ShelfEntryResponse(BaseModel):
    book_id: int
    status: Status
    progress: float


def _to_response(entry: ShelfEntry) -> ShelfEntryResponse:
    return ShelfEntryResponse(**asdict(entry))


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
        return [_to_response(entry) for entry in view_shelves.execute()]

    @router.put("/{book_id}/status")
    def status(book_id: BookId, request: StatusRequest) -> ShelfEntryResponse:
        return _to_response(moves[request.status].execute(book_id))

    @router.put("/{book_id}/progress")
    def progress(book_id: BookId, request: ProgressRequest) -> ShelfEntryResponse:
        return _to_response(save_progress.execute(book_id, request.progress))

    @router.delete("/{book_id}", status_code=204, response_class=Response)
    def remove(book_id: BookId) -> None:
        remove_from_shelves.execute(book_id)

    return router
