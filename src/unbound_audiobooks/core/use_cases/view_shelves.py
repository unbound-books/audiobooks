from ..domain.shelf import ShelfEntry
from ..ports import ReadingShelves


class ViewShelves:
    def __init__(self, shelves: ReadingShelves):
        self._shelves = shelves

    def execute(self) -> list[ShelfEntry]:
        return self._shelves.entries()
