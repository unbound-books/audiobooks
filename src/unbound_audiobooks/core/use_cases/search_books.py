from unbound_audiobooks.core.domain.book import FIRST_PAGE, PageNumber, SearchResult
from unbound_audiobooks.core.ports import BookCatalog

PAGE_SIZE = 100


class SearchBooks:
    def __init__(self, catalog: BookCatalog):
        self._catalog = catalog

    def execute(
        self, text: str, genre: str | None = None, page: PageNumber = FIRST_PAGE
    ) -> SearchResult:
        return self._catalog.search(text, genre, page, size=PAGE_SIZE)
