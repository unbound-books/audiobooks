import asyncio

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryBookDownloads, InMemoryUserLibrary
from unbound_audiobooks.adapters.api.downloads import (
    add_error_handlers,
    download_events,
    downloads_router,
)
from unbound_audiobooks.adapters.api.library import library_router
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.download import Download, DownloadState
from unbound_audiobooks.core.use_cases.download_book import DownloadBook
from unbound_audiobooks.core.use_cases.watch_downloads import WatchDownloads
from unbound_audiobooks.core.use_cases.check_book import CheckBook
from unbound_audiobooks.core.use_cases.view_library import ViewLibrary


@pytest.fixture
def downloads():
    return InMemoryBookDownloads({(84, Format.TXT)})


@pytest.fixture
def library():
    return InMemoryUserLibrary()


@pytest.fixture
def client(downloads, library):
    # run at once, so that the tests don't have to wait
    router = downloads_router(
        CheckBook(downloads),
        DownloadBook(downloads, library),
        WatchDownloads(downloads),
        start=lambda task: task(),
    )
    app = FastAPI()
    app.include_router(router)
    app.include_router(library_router(ViewLibrary(library)))
    add_error_handlers(app)
    return TestClient(app)


def test_accepts_a_download_and_then_does_it(client, library, downloads):
    watch = downloads.watch()

    response = client.post("/books/84/download", json={"format": "txt"})

    assert response.status_code == 202
    assert library.has(84, Format.TXT)
    assert watch.updates()[-1].state == DownloadState.DONE


def test_an_unknown_book_is_not_found(client, downloads):
    watch = downloads.watch()

    response = client.post("/books/1/download", json={"format": "txt"})

    assert response.status_code == 404
    assert watch.updates() == []


def test_only_takes_an_id_and_a_known_format(client):
    assert client.post("/books/84/download", json={"format": "pdf"}).status_code == 422
    assert client.post("/books/0/download", json={"format": "txt"}).status_code == 422


def test_the_library_lists_what_was_downloaded(client):
    client.post("/books/84/download", json={"format": "txt"})

    assert client.get("/library").json() == [{"book_id": 84, "format": "txt"}]


def test_the_stream_sends_what_happens(downloads):
    async def read_one():
        events = download_events(WatchDownloads(downloads), interval=0)
        reading = asyncio.ensure_future(anext(events))
        await asyncio.sleep(0)
        downloads.report(Download(11, Format.EPUB, received=5, total=10))
        event = await reading
        await events.aclose()
        return event

    event = asyncio.run(read_one())

    assert (event.book_id, event.received, event.total) == (11, 5, 10)
