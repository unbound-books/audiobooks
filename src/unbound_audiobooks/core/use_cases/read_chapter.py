from ..domain.book import BookId, Chapter, ChapterNumber
from ..domain.errors import BookUnavailable
from ..ports import BookTexts


class ReadChapter:
    def __init__(self, texts: BookTexts):
        self._texts = texts

    def execute(self, book_id: BookId, chapter_number: ChapterNumber) -> Chapter:
        chapters = self._texts.chapters(book_id)
        if chapter_number not in chapters:
            raise BookUnavailable(f"Book {book_id} has no chapter {chapter_number}")
        return chapters[chapter_number]
