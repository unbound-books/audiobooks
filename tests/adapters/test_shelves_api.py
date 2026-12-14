import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryReadingShelves
from unbound_audiobooks.adapters.api.shelves import shelves_router
from unbound_audiobooks.core.use_cases.finish_book import FinishBook
from unbound_audiobooks.core.use_cases.start_book import StartBook
from unbound_audiobooks.core.use_cases.want_book import WantBook
from unbound_audiobooks.core.use_cases.remove_from_shelves import RemoveFromShelves
from unbound_audiobooks.core.use_cases.save_progress import SaveProgress
from unbound_audiobooks.core.use_cases.view_shelves import ViewShelves


@pytest.fixture
def client():
    shelves = InMemoryReadingShelves()
    app = FastAPI()
    app.include_router(
        shelves_router(
            ViewShelves(shelves),
            WantBook(shelves),
            StartBook(shelves),
            FinishBook(shelves),
            SaveProgress(shelves),
            RemoveFromShelves(shelves),
        )
    )
    return TestClient(app)


def test_shelves_a_book_saves_its_place_and_removes_it(client):
    client.put("/shelves/84/status", json={"status": "want"})
    saved = client.put("/shelves/84/progress", json={"progress": 0.3}).json()

    assert saved == {"book_id": 84, "status": "reading", "progress": 0.3}
    assert client.get("/shelves").json() == [saved]

    assert client.delete("/shelves/84").status_code == 204
    assert client.get("/shelves").json() == []


@pytest.mark.parametrize("status", ["want", "reading", "finished"])
def test_moves_a_book_to_the_shelf_asked_for(client, status):
    client.put("/shelves/84/status", json={"status": status})

    assert client.get("/shelves").json()[0]["status"] == status


def test_only_takes_a_known_status_and_a_progress_within_the_book(client):
    assert client.put("/shelves/84/status", json={"status": "lost"}).status_code == 422
    assert client.put("/shelves/84/progress", json={"progress": 2}).status_code == 422
