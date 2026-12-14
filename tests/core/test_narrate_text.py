from tests.in_memory import InMemoryNarrator
from unbound_audiobooks.core.use_cases.narrate_text import NarrateText


def test_reads_a_text_aloud():
    narration = NarrateText(InMemoryNarrator()).execute("It was alive.")

    assert narration.media_type == "audio/wav"
    assert narration.audio
