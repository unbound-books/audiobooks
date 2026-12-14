from dataclasses import dataclass


@dataclass(frozen=True)
class Narration:
    """A text read aloud."""

    audio: bytes
    media_type: str
