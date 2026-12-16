from ..domain.book import BookId, Chapters
from ..ports import BookTexts


class ViewContents:
    def __init__(self, texts: BookTexts):
        self._texts = texts

    def execute(self, book_id: BookId) -> Chapters:
        return self._texts.chapters(book_id)
