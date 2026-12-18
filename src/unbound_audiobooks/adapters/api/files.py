from fastapi import APIRouter, Response

from unbound_audiobooks.adapters.api.params import BookIdParam
from unbound_audiobooks.core.use_cases.list_book_files import ListBookFiles
from unbound_audiobooks.core.use_cases.view_book_file import ViewBookFile

# a book's files don't change, so a browser may keep them for a day
FILE_CACHE = "max-age=86400"


def files_router(list_book_files: ListBookFiles, view_book_file: ViewBookFile) -> APIRouter:
    router = APIRouter(prefix="/books/{book_id}/files", tags=["files"])

    @router.get("")
    def sizes(book_id: BookIdParam) -> dict[str, int]:
        return list_book_files.execute(book_id)

    @router.get("/{path:path}", response_class=Response)
    def file(book_id: BookIdParam, path: str) -> Response:
        found = view_book_file.execute(book_id, path)
        return Response(
            found.content,
            media_type=found.media_type,
            headers={
                "Cache-Control": FILE_CACHE,
                # a book's pages may carry script, which must not run from here
                # if someone opens one directly
                "Content-Security-Policy": "sandbox",
                "X-Content-Type-Options": "nosniff",
            },
        )

    return router
