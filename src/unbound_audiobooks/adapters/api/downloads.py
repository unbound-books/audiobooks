from typing import Annotated

from fastapi import APIRouter, FastAPI, Path, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed
from unbound_audiobooks.core.use_cases.download_book import DownloadBook


class DownloadRequest(BaseModel):
    format: Format


def downloads_router(download_book: DownloadBook) -> APIRouter:
    router = APIRouter(prefix="/books", tags=["downloads"])

    # a plain function, so that FastAPI runs the blocking work in a thread pool
    @router.post("/{book_id}/download", status_code=204, response_class=Response)
    def download(
        book_id: Annotated[int, Path(ge=1, lt=2**63)], request: DownloadRequest
    ) -> None:
        download_book.execute(book_id, request.format)

    return router


def add_error_handlers(app: FastAPI) -> None:
    """Turns what can go wrong in the core into HTTP responses."""

    def handler(status: int):
        async def respond(request: Request, error: Exception) -> JSONResponse:
            return JSONResponse({"detail": str(error)}, status)

        return respond

    app.add_exception_handler(BookUnavailable, handler(404))
    app.add_exception_handler(DownloadFailed, handler(502))
