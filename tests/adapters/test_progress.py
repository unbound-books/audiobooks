from unbound_audiobooks.adapters.downloads.progress import DownloadProgress
from unbound_audiobooks.core.domain.book import Format
from unbound_audiobooks.core.domain.download import Download, DownloadState


def test_whoever_comes_late_learns_how_far_a_download_is():
    progress = DownloadProgress()

    with progress.track(84, Format.TXT) as on_progress:
        on_progress(5, 10)
        watch = progress.watch()

        assert watch.updates() == [Download(84, Format.TXT, received=5, total=10)]


def test_only_the_latest_news_of_a_download_is_kept():
    progress = DownloadProgress()
    watch = progress.watch()

    with progress.track(84, Format.TXT) as on_progress:
        on_progress(5, 10)

    assert watch.updates() == [Download(84, Format.TXT, DownloadState.DONE)]
    assert watch.updates() == []
