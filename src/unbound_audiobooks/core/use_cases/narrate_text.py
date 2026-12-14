from ..domain.narration import Narration
from ..ports import Narrator


class NarrateText:
    def __init__(self, narrator: Narrator):
        self._narrator = narrator

    def execute(self, text: str) -> Narration:
        return self._narrator.narrate(text)
