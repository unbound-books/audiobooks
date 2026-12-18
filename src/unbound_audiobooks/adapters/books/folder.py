import os
import tempfile
from pathlib import Path
from typing import BinaryIO

from unbound_audiobooks.core.domain.book import BookId


class FolderBookFiles:
    def __init__(self, folder: Path):
        self._folder = folder

    def has(self, book_id: BookId) -> bool:
        return self._path(book_id).is_file()

    def load(self, book_id: BookId) -> bytes | None:
        path = self._path(book_id)
        return path.read_bytes() if path.is_file() else None

    def open(self, book_id: BookId) -> BinaryIO | None:
        """For reading a part of a book without loading all of it."""
        path = self._path(book_id)
        return path.open("rb") if path.is_file() else None

    def save(self, book_id: BookId, content: bytes) -> None:
        self._folder.mkdir(parents=True, exist_ok=True)

        # written aside and then renamed, so a half written book is never seen
        handle, partial = tempfile.mkstemp(dir=self._folder, suffix=".part")
        try:
            with os.fdopen(handle, "wb") as file:
                file.write(content)
            os.replace(partial, self._path(book_id))
        finally:
            Path(partial).unlink(missing_ok=True)

    def _path(self, book_id: BookId) -> Path:
        # our own name, nothing from outside ends up in a path
        return self._folder / f"{book_id.value}.epub"
