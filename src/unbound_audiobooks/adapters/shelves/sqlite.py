from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.shelf import Progress, ShelfEntry, Status
from unbound_audiobooks.lib.sqlite_client import SqliteClient

SCHEMA = """
CREATE TABLE IF NOT EXISTS shelves (
    book_id  INTEGER PRIMARY KEY,
    status   TEXT NOT NULL,
    progress REAL NOT NULL,
    -- the higher, the more recently touched
    touched  INTEGER NOT NULL
)
"""

SELECT = "SELECT book_id, status, progress FROM shelves"


class SqliteReadingShelves:
    def __init__(self, client: SqliteClient):
        self._client = client
        client.execute(SCHEMA)

    def find(self, book_id: BookId) -> ShelfEntry | None:
        rows = self._client.query(f"{SELECT} WHERE book_id = ?", (book_id.value,))
        return _to_entry(rows[0]) if rows else None

    def put(self, entry: ShelfEntry) -> None:
        self._client.execute(
            """
            INSERT OR REPLACE INTO shelves (book_id, status, progress, touched)
            VALUES (?, ?, ?, (SELECT COALESCE(MAX(touched), 0) + 1 FROM shelves))
            """,
            (entry.book_id.value, entry.status, entry.progress.value),
        )

    def remove(self, book_id: BookId) -> None:
        self._client.execute("DELETE FROM shelves WHERE book_id = ?", (book_id.value,))

    def entries(self) -> list[ShelfEntry]:
        rows = self._client.query(f"{SELECT} ORDER BY touched DESC")
        return [_to_entry(row) for row in rows]


def _to_entry(row) -> ShelfEntry:
    book_id, status, progress = row
    return ShelfEntry(BookId(book_id), Status(status), Progress(progress))
