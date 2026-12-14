from unbound_audiobooks.core.domain.book import BookSummary
from unbound_audiobooks.core.ports import BookCatalog

SHOWN = 9


class ViewPopular:
    def __init__(self, catalog: BookCatalog):
        self._catalog = catalog

    def execute(self) -> list[BookSummary]:
        return self._catalog.search("", None, 1, SHOWN).books
