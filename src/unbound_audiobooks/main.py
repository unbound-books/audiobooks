import os
from pathlib import Path

from fastapi import APIRouter, FastAPI
from fastapi.staticfiles import StaticFiles

from unbound_audiobooks.adapters.api.downloads import (
    add_error_handlers,
    downloads_router,
)
from unbound_audiobooks.adapters.api.catalog import catalog_router
from unbound_audiobooks.adapters.api.library import library_router
from unbound_audiobooks.adapters.api.narrations import narrations_router
from unbound_audiobooks.adapters.narration.kitten import KittenNarrator
from unbound_audiobooks.lib.kitten import KittenClient
from unbound_audiobooks.core.use_cases.narrate_text import NarrateText
from unbound_audiobooks.adapters.catalog.unbound_books import UnboundBooksCatalog
from unbound_audiobooks.adapters.api.reading import reading_router
from unbound_audiobooks.adapters.books.epub_books import EpubBooks
from unbound_audiobooks.adapters.api.shelves import shelves_router
from unbound_audiobooks.adapters.shelves.sqlite import SqliteReadingShelves
from unbound_audiobooks.adapters.books.book_downloads import UnboundBooksDownloads
from unbound_audiobooks.adapters.books.folder import FolderBookFiles
from unbound_audiobooks.lib.http_client import HttpClient
from unbound_audiobooks.adapters.books.progress import DownloadProgress
from unbound_audiobooks.adapters.books.unbound_books import UnboundBooksSource
from unbound_audiobooks.adapters.library.sqlite import SqliteUserLibrary
from unbound_audiobooks.lib.sqlite_client import SqliteClient
from unbound_audiobooks.core.use_cases.download_book import DownloadBook
from unbound_audiobooks.core.use_cases.watch_downloads import WatchDownloads
from unbound_audiobooks.core.use_cases.check_book import CheckBook
from unbound_audiobooks.core.use_cases.view_library import ViewLibrary
from unbound_audiobooks.core.use_cases.view_contents import ViewContents
from unbound_audiobooks.core.use_cases.read_chapter import ReadChapter
from unbound_audiobooks.core.use_cases.view_picture import ViewPicture
from unbound_audiobooks.core.use_cases.finish_book import FinishBook
from unbound_audiobooks.core.use_cases.start_book import StartBook
from unbound_audiobooks.core.use_cases.want_book import WantBook
from unbound_audiobooks.core.use_cases.remove_from_shelves import RemoveFromShelves
from unbound_audiobooks.core.use_cases.save_progress import SaveProgress
from unbound_audiobooks.core.use_cases.view_shelves import ViewShelves
from unbound_audiobooks.core.use_cases.list_genres import ListGenres
from unbound_audiobooks.core.use_cases.search_books import SearchBooks
from unbound_audiobooks.core.use_cases.view_book import ViewBook
from unbound_audiobooks.core.use_cases.view_genres import ViewGenres
from unbound_audiobooks.core.use_cases.view_popular import ViewPopular
from unbound_audiobooks.core.use_cases.view_similar import ViewSimilar

DATA = Path(os.environ.get("DATA_DIR", "data"))
FRONTEND = Path(os.environ.get("FRONTEND_DIR", "frontend/dist"))
UNBOUND_BOOKS_URL = os.environ.get("UNBOUND_BOOKS_URL", "http://127.0.0.1:8000")


def create_app(
    data: Path = DATA,
    unbound_books_url: str = UNBOUND_BOOKS_URL,
    frontend: Path = FRONTEND,
) -> FastAPI:
    app = FastAPI(title="Unbound Audiobooks")

    # every endpoint lives under /api
    api = APIRouter(prefix="/api")

    @api.get("/")
    def read_root():
        return {"message": "Hello from Unbound Audiobooks"}

    files = FolderBookFiles(data / "books")
    downloads = UnboundBooksDownloads(
        UnboundBooksSource(HttpClient(), unbound_books_url),
        files,
        DownloadProgress(),
    )
    database = SqliteClient(data / "library.db")
    library = SqliteUserLibrary(database)
    shelves = SqliteReadingShelves(database)
    download_book = DownloadBook(downloads, library)
    api.include_router(
        downloads_router(
            CheckBook(downloads), download_book, WatchDownloads(downloads)
        )
    )
    api.include_router(library_router(ViewLibrary(library)))
    api.include_router(
        shelves_router(
            ViewShelves(shelves),
            WantBook(shelves),
            StartBook(shelves),
            FinishBook(shelves),
            SaveProgress(shelves),
            RemoveFromShelves(shelves),
        )
    )
    books = EpubBooks(files)
    api.include_router(
        reading_router(ViewContents(books), ReadChapter(books), ViewPicture(books))
    )
    narrator = KittenNarrator(KittenClient())
    api.include_router(narrations_router(NarrateText(narrator)))
    catalog = UnboundBooksCatalog(HttpClient(), unbound_books_url)
    api.include_router(
        catalog_router(
            SearchBooks(catalog),
            ViewBook(catalog),
            ViewPopular(catalog),
            ViewGenres(catalog),
            ViewSimilar(catalog),
            ListGenres(),
        )
    )
    app.include_router(api)
    add_error_handlers(app)
    if frontend.is_dir():
        app.mount("/", StaticFiles(directory=frontend, html=True))
    return app


app = create_app()
