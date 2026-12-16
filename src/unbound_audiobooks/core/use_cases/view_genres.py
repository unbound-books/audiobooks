from unbound_audiobooks.core.domain.book import FEATURED_GENRES, BookSummary
from unbound_audiobooks.core.ports import BookCatalog

SHOWN = 8


class ViewGenres:
    def __init__(self, catalog: BookCatalog):
        self._catalog = catalog

    def execute(self) -> dict[str, list[BookSummary]]:
        return {
            genre: self._catalog.search(genre=genre, size=SHOWN).books
            for genre in FEATURED_GENRES
        }
