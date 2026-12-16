from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.lib.sqlite_client import SqliteClient

SCHEMA = """
CREATE TABLE IF NOT EXISTS library (
    book_id INTEGER PRIMARY KEY
)
"""


class SqliteUserLibrary:
    def __init__(self, client: SqliteClient):
        self._client = client
        client.execute(SCHEMA)

    def add(self, book_id: BookId) -> None:
        self._client.execute(
            "INSERT OR IGNORE INTO library (book_id) VALUES (?)", (book_id.value,)
        )

    def has(self, book_id: BookId) -> bool:
        rows = self._client.query(
            "SELECT 1 FROM library WHERE book_id = ?", (book_id.value,)
        )
        return bool(rows)

    def books(self) -> list[BookId]:
        rows = self._client.query("SELECT book_id FROM library")
        return [BookId(book_id) for (book_id,) in rows]
