import os
import tempfile
from pathlib import Path

from unbound_audiobooks.core.domain.book import Format


class FolderBookFiles:
    def __init__(self, folder: Path):
        self._folder = folder

    def has(self, book_id: int, book_format: Format) -> bool:
        return self._path(book_id, book_format).is_file()

    def save(self, book_id: int, book_format: Format, content: bytes) -> None:
        self._folder.mkdir(parents=True, exist_ok=True)

        # written aside and then renamed, so a half written book is never seen
        handle, partial = tempfile.mkstemp(dir=self._folder, suffix=".part")
        try:
            with os.fdopen(handle, "wb") as file:
                file.write(content)
            os.replace(partial, self._path(book_id, book_format))
        finally:
            Path(partial).unlink(missing_ok=True)

    def _path(self, book_id: int, book_format: Format) -> Path:
        # our own name, nothing from outside ends up in a path
        return self._folder / f"{int(book_id)}.{Format(book_format).value}"
