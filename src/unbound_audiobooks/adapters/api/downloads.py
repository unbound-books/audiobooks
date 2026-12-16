import asyncio
import threading
from collections.abc import AsyncIterator, Callable
from contextlib import suppress

from fastapi import APIRouter, FastAPI, Request, Response
from fastapi.responses import JSONResponse
from fastapi.sse import EventSourceResponse

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.adapters.api.responses import DownloadEvent
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.errors import (
    BookUnavailable,
    CatalogUnavailable,
    DownloadFailed,
    NarrationFailed,
)
from unbound_audiobooks.core.use_cases.check_book import CheckBook
from unbound_audiobooks.core.use_cases.download_book import DownloadBook
from unbound_audiobooks.core.use_cases.watch_downloads import WatchDownloads

# how often the stream looks for news, in seconds
INTERVAL = 0.2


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

    def run(book_id: BookId) -> None:
        # the stream already tells how these went
        with suppress(BookUnavailable, DownloadFailed):
            download_book.execute(book_id)

    @router.post("/books/{book_id}/download", status_code=202, response_class=Response)
    def download(book_id: BookIdParam) -> None:
        check_book.execute(book_id)
        start(lambda: run(book_id))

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
    app.add_exception_handler(CatalogUnavailable, handler(502))
    app.add_exception_handler(NarrationFailed, handler(503))


async def download_events(
    watch_downloads: WatchDownloads, interval: float = INTERVAL
) -> AsyncIterator[DownloadEvent]:
    watch = watch_downloads.execute()
    try:
        while True:
            for download in watch.updates():
                yield DownloadEvent.from_download(download)
            await asyncio.sleep(interval)
    finally:
        watch.close()
