from ..domain.book import BookId, Chapter
from ..domain.errors import BookUnavailable
from ..ports import BookTexts


class ReadChapter:
    def __init__(self, texts: BookTexts):
        self._texts = texts

    def execute(self, book_id: BookId, number: int) -> Chapter:
        """Chapters are numbered from 1."""
        chapters = self._texts.chapters(book_id)
        if not 1 <= number <= len(chapters):
            raise BookUnavailable(f"Book {book_id} has no chapter {number}")
        return chapters[number - 1]
