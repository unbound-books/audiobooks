from concurrent.futures import ThreadPoolExecutor

import pytest

from unbound_audiobooks.adapters.library.sqlite_client import SqliteClient


@pytest.fixture
def client(tmp_path):
    client = SqliteClient(tmp_path / "new folder" / "numbers.db")
    client.execute("CREATE TABLE numbers (n INTEGER)")
    client.execute("INSERT INTO numbers VALUES (?)", [1])
    return client


def test_answers_on_any_thread(client):
    sql = "SELECT n FROM numbers"
    assert client.query(sql) == [(1,)]

    with ThreadPoolExecutor(max_workers=1) as other_thread:
        assert other_thread.submit(client.query, sql).result() == [(1,)]


def test_changes_are_seen_by_other_clients(client, tmp_path):
    other = SqliteClient(tmp_path / "new folder" / "numbers.db")

    assert other.query("SELECT n FROM numbers") == [(1,)]
