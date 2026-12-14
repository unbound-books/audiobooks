import io
import wave

import pytest

from tests.in_memory import InMemoryNarrator
from unbound_audiobooks.adapters.narration.kitten import KittenNarrator
from unbound_audiobooks.lib.kitten import KittenClient


# the real one downloads its model the first time
@pytest.fixture(scope="module", params=["in memory", "kitten"])
def narrator(request):
    if request.param == "kitten":
        return KittenNarrator(KittenClient())
    return InMemoryNarrator()


def seconds(narration):
    with wave.open(io.BytesIO(narration.audio)) as file:
        return file.getnframes() / file.getframerate()


def test_longer_texts_take_longer_to_hear(narrator):
    short = narrator.narrate("It was alive.")
    long = narrator.narrate("It was alive, and it looked at me from across the room.")

    assert short.media_type == "audio/wav"
    assert 0 < seconds(short) < seconds(long)
