from ..ports import BookDownloads, DownloadWatch


class WatchDownloads:
    def __init__(self, downloads: BookDownloads):
        self._downloads = downloads

    def execute(self) -> DownloadWatch:
        return self._downloads.watch()
