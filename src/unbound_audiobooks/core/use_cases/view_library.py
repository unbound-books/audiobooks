from ..domain.book import LibraryBook
from ..ports import UserLibrary


class ViewLibrary:
    def __init__(self, library: UserLibrary):
        self._library = library

    def execute(self) -> list[LibraryBook]:
        return self._library.books()
