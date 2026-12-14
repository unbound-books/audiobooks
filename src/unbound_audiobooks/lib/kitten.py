"""The Kitten speech model."""

import io
import json
import re
import threading
import wave
from pathlib import Path

import numpy as np
from kittenml.kittentts2_tiny import KittenTTS2Tiny
from kittenml.kittentts2_tiny.frontend import english

from .tiny_bart import TinyBart

# what the model makes, in samples per second
RATE = 24_000


class KittenError(Exception):
    pass


class _NumpyFallback(english.Fallback):
    """How the library pronounces the words its dictionaries lack, without PyTorch.

    The library offers no way to choose this, so it takes the place of its own
    class, and counts on what that class does inside.
    """

    def __init__(self, model_dir: str, cmu_lexicon: str):
        folder = Path(model_dir)
        config = json.loads((folder / "config.json").read_text())
        self._model = TinyBart(folder)
        # the first four are placeholders
        letters = enumerate(config["grapheme_chars"])
        self.g2i = {letter: i for i, letter in letters if i > 3}
        phonemes = enumerate(config["phoneme_chars"])
        self.i2p = {i: phoneme for i, phoneme in phonemes if i > 3}
        self.cmu = json.loads(Path(cmu_lexicon).read_text(encoding="utf-8"))
        known = re.escape("".join(self.g2i))
        self._pieces = re.compile(rf"(\d+)|([{known}]+)|(.)", re.S)
        self._memo: dict[str, str] = {}
        self.used, self.skipped = [], []

    def _bart(self, word: str) -> str:
        if word not in self._memo:
            # two places are taken by the start and end marks
            step = self._model.max_length - 2
            said = []
            for start in range(0, len(word), step):
                letters = [self.g2i[c] for c in word[start : start + step]]
                ids = self._model.generate([1, *letters, 2])
                said.append("".join(self.i2p.get(i, "") for i in ids))
            self._memo[word] = "".join(said).replace("ɾ", "T").replace("ʔ", "t")
        return self._memo[word]


english.Fallback = _NumpyFallback


class KittenClient:
    """Loads the model when first asked to speak, downloading it if it has to."""

    def __init__(self, model: str = "KittenML/kitten-tts-2-nano"):
        self._name = model
        self._model: KittenTTS2Tiny | None = None
        # the model is only asked for one thing at a time
        self._lock = threading.Lock()

    def speak(self, text: str, voice: str) -> bytes:
        """The text read aloud, as a WAV file."""
        try:
            with self._lock:
                if self._model is None:
                    self._model = KittenTTS2Tiny(self._name)
                samples = self._model.generate(text, voice=voice)
        except Exception as error:
            # the library fails in as many ways as what it is built on
            raise KittenError(str(error)) from error
        return _to_wav(samples)


def _to_wav(samples: np.ndarray) -> bytes:
    sixteen_bit = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    content = io.BytesIO()
    with wave.open(content, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(sixteen_bit.tobytes())
    return content.getvalue()
