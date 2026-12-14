class BookUnavailable(Exception):
    """There is no such book, or not in that format."""


class DownloadFailed(Exception):
    """The book exists, but we couldn't get it."""
