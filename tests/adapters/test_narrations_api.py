import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from tests.in_memory import InMemoryNarrator
from unbound_audiobooks.adapters.api.downloads import add_error_handlers
from unbound_audiobooks.adapters.api.narrations import narrations_router
from unbound_audiobooks.core.domain.errors import NarrationFailed
from unbound_audiobooks.core.use_cases.narrate_text import NarrateText


class SilentNarrator:
    def narrate(self, text):
        raise NarrationFailed("Lost its voice")


def client_of(narrator):
    app = FastAPI()
    app.include_router(narrations_router(NarrateText(narrator)))
    add_error_handlers(app)
    return TestClient(app)


@pytest.fixture
def client():
    return client_of(InMemoryNarrator())


def test_answers_with_the_audio(client):
    response = client.post("/narrations", json={"text": "It was alive."})

    assert response.headers["content-type"] == "audio/wav"
    assert response.content.startswith(b"RIFF")


def test_there_has_to_be_something_to_read(client):
    assert client.post("/narrations", json={"text": "  "}).status_code == 422


def test_says_when_it_cannot_narrate():
    response = client_of(SilentNarrator()).post("/narrations", json={"text": "Hi."})

    assert response.status_code == 503
