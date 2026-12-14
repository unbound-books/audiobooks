class BookUnavailable(Exception):
    """There is no such book, or not in that format."""


class CatalogUnavailable(Exception):
    """We couldn't ask what books there are."""


class DownloadFailed(Exception):
    """The book exists, but we couldn't get it."""


class NarrationFailed(Exception):
    """We couldn't read the text aloud."""
