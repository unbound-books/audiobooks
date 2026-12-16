from unbound_audiobooks.core.domain.book import GENRES


class ListGenres:
    def execute(self) -> list[str]:
        return list(GENRES)
