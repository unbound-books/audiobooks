from ..domain.book import BookId
from ..ports import UserLibrary


class ViewLibrary:
    def __init__(self, library: UserLibrary):
        self._library = library

    def execute(self) -> list[BookId]:
        return self._library.books()
