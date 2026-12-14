import os
from pathlib import Path

from fastapi import APIRouter, FastAPI

from unbound_audiobooks.adapters.api.downloads import (
    add_error_handlers,
    downloads_router,
)
from unbound_audiobooks.adapters.books.http_client import HttpClient
from unbound_audiobooks.adapters.books.unbound_books import UnboundBooksSource
from unbound_audiobooks.adapters.files.folder import FolderBookFiles
from unbound_audiobooks.adapters.library.sqlite import SqliteUserLibrary
from unbound_audiobooks.adapters.library.sqlite_client import SqliteClient
from unbound_audiobooks.core.use_cases.download_book import DownloadBook

DATA = Path(os.environ.get("DATA_DIR", "data"))
UNBOUND_BOOKS_URL = os.environ.get("UNBOUND_BOOKS_URL", "http://127.0.0.1:8000")


def create_app(
    data: Path = DATA, unbound_books_url: str = UNBOUND_BOOKS_URL
) -> FastAPI:
    app = FastAPI(title="Unbound Audiobooks")

    # every endpoint lives under /api
    api = APIRouter(prefix="/api")

    @api.get("/")
    def read_root():
        return {"message": "Hello from Unbound Audiobooks"}

    source = UnboundBooksSource(HttpClient(), unbound_books_url)
    download_book = DownloadBook(
        source,
        FolderBookFiles(data / "books"),
        SqliteUserLibrary(SqliteClient(data / "library.db")),
    )
    api.include_router(downloads_router(download_book))
    app.include_router(api)
    add_error_handlers(app)
    return app


app = create_app()
