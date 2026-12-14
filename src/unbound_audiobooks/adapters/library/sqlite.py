from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.lib.sqlite_client import SqliteClient

SCHEMA = """
CREATE TABLE IF NOT EXISTS library (
    book_id INTEGER NOT NULL,
    format  TEXT NOT NULL,
    PRIMARY KEY (book_id, format)
)
"""


class SqliteUserLibrary:
    def __init__(self, client: SqliteClient):
        self._client = client
        client.execute(SCHEMA)

    def add(self, book_id: int, book_format: Format) -> None:
        self._client.execute(
            "INSERT OR IGNORE INTO library (book_id, format) VALUES (?, ?)",
            (book_id, book_format),
        )

    def has(self, book_id: int, book_format: Format) -> bool:
        rows = self._client.query(
            "SELECT 1 FROM library WHERE book_id = ? AND format = ?",
            (book_id, book_format),
        )
        return bool(rows)
