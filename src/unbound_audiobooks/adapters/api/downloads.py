import asyncio
import threading
from collections.abc import AsyncIterator, Callable
from contextlib import suppress
from dataclasses import asdict
from typing import Annotated

from fastapi import APIRouter, FastAPI, Path, Request, Response
from fastapi.responses import JSONResponse
from fastapi.sse import EventSourceResponse
from pydantic import BaseModel

from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.download import DownloadState
from unbound_audiobooks.core.domain.errors import BookUnavailable, DownloadFailed
from unbound_audiobooks.core.use_cases.download_book import DownloadBook
from unbound_audiobooks.core.use_cases.watch_downloads import WatchDownloads
from unbound_audiobooks.core.use_cases.check_book import CheckBook

# how often the stream looks for news, in seconds
INTERVAL = 0.2


class DownloadRequest(BaseModel):
    format: Format


class DownloadEvent(BaseModel):
    book_id: int
    format: Format
    state: DownloadState
    received: int
    total: int | None
    error: str | None


def in_background(task: Callable[[], None]) -> None:
    # a daemon thread, so that a long download doesn't keep the server from stopping
    threading.Thread(target=task, daemon=True).start()


def downloads_router(
    check_book: CheckBook,
    download_book: DownloadBook,
    watch_downloads: WatchDownloads,
    start: Callable[[Callable[[], None]], None] = in_background,
) -> APIRouter:
    router = APIRouter(tags=["downloads"])

    def run(book_id: int, book_format: Format) -> None:
        # the stream already tells how these went
        with suppress(BookUnavailable, DownloadFailed):
            download_book.execute(book_id, book_format)

    @router.post("/books/{book_id}/download", status_code=202, response_class=Response)
    def download(
        book_id: Annotated[int, Path(ge=1, lt=2**63)],
        request: DownloadRequest,
    ) -> None:
        check_book.execute(book_id, request.format)
        start(lambda: run(book_id, request.format))

    @router.get("/downloads", response_class=EventSourceResponse)
    async def stream() -> AsyncIterator[DownloadEvent]:
        async for event in download_events(watch_downloads):
            yield event

    return router


def add_error_handlers(app: FastAPI) -> None:
    """Turns what can go wrong in the core into HTTP responses."""

    def handler(status: int):
        async def respond(request: Request, error: Exception) -> JSONResponse:
            return JSONResponse({"detail": str(error)}, status)

        return respond

    app.add_exception_handler(BookUnavailable, handler(404))
    app.add_exception_handler(DownloadFailed, handler(502))


async def download_events(
    watch_downloads: WatchDownloads, interval: float = INTERVAL
) -> AsyncIterator[DownloadEvent]:
    watch = watch_downloads.execute()
    try:
        while True:
            for download in watch.updates():
                yield DownloadEvent(**asdict(download))
            await asyncio.sleep(interval)
    finally:
        watch.close()
