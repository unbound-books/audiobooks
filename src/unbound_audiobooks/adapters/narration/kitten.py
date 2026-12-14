from unbound_audiobooks.core.domain.errors import NarrationFailed
from unbound_audiobooks.core.domain.narration import Narration
from unbound_audiobooks.lib.kitten import KittenClient, KittenError


class KittenNarrator:
    def __init__(self, kitten: KittenClient, voice: str = "Eleanor"):
        self._kitten = kitten
        self._voice = voice

    def narrate(self, text: str) -> Narration:
        try:
            audio = self._kitten.speak(text, self._voice)
        except KittenError as error:
            raise NarrationFailed(f"Couldn't narrate the text: {error}") from error
        return Narration(audio, "audio/wav")
