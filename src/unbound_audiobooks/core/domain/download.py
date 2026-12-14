from dataclasses import dataclass
from enum import StrEnum

from .book import Format


class DownloadState(StrEnum):
    DOWNLOADING = "downloading"
    DONE = "done"
    FAILED = "failed"


@dataclass(frozen=True)
class Download:
    book_id: int
    format: Format
    state: DownloadState = DownloadState.DOWNLOADING
    received: int = 0
    # in bytes, when it is known
    total: int | None = None
    error: str | None = None
