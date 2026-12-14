from ..domain.book import Chapter
from ..ports import BookTexts


class ViewContents:
    def __init__(self, texts: BookTexts):
        self._texts = texts

    def execute(self, book_id: int) -> list[Chapter]:
        return self._texts.chapters(book_id)
