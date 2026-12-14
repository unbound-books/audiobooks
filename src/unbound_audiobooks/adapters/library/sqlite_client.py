import sqlite3
import threading
from collections.abc import Mapping, Sequence
from pathlib import Path


class SqliteClient:
    """Queries and changes, with a connection for each thread that asks."""

    def __init__(self, database: Path):
        self._database = database
        self._local = threading.local()

    def query(self, sql: str, parameters: Sequence | Mapping = ()) -> list[tuple]:
        # fetching everything leaves no read open between queries
        return self._connection().execute(sql, parameters).fetchall()

    def execute(self, sql: str, parameters: Sequence | Mapping = ()) -> None:
        """Makes one change, committed before returning."""
        with self._connection() as connection:
            connection.execute(sql, parameters)

    def _connection(self) -> sqlite3.Connection:
        if not hasattr(self._local, "connection"):
            self._database.parent.mkdir(parents=True, exist_ok=True)
            self._local.connection = sqlite3.connect(self._database)
        return self._local.connection
