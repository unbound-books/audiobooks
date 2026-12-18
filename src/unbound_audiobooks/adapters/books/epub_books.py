"""The text and pictures of the books we keep."""

from unbound_audiobooks.core.domain.book import (
    BookId,
    Block,
    Chapter,
    Chapters,
    Paragraph,
    Picture,
)
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.domain.picture import Image, PictureNumber
from unbound_audiobooks.lib import epub

from .folder import FolderBookFiles

# the mirror's licence notices and the page numbers of the printed book
NOT_THE_BOOK = frozenset({"pg-boilerplate", "pagenum"})
# the mirror's pages that show one picture alone, with a link back to the text
PICTURE_PAGES = frozenset({"x-ebookmaker-wrapper"})


class EpubBooks:
    def __init__(self, files: FolderBookFiles):
        self._files = files

    def chapters(self, book_id: BookId) -> Chapters:
        content = self._files.load(book_id)
        if content is None:
            raise BookUnavailable(f"Book {book_id} isn't downloaded")

        sections = epub.read_sections(
            content, skip_classes=NOT_THE_BOOK, skip_pages=PICTURE_PAGES
        )
        chapters = [_to_chapter(section) for section in sections]
        return Chapters([chapter for chapter in chapters if chapter.blocks])

    def picture(self, book_id: BookId, number: PictureNumber) -> Image:
        book = self._files.open(book_id)
        if book is None:
            raise BookUnavailable(f"Book {book_id} isn't downloaded")

        with book:
            found = epub.read_picture(book, number.value)
        if found is None:
            raise BookUnavailable(f"Book {book_id} has no picture {number}")
        return Image(found.content, found.media_type)


def _to_chapter(section: epub.Section) -> Chapter:
    blocks = section.blocks
    match blocks:
        case [epub.Paragraph(heading=True), *rest]:
            # the chapter opens with its own title, which we already have
            blocks = rest
    return Chapter(section.title, [_to_block(block) for block in blocks])


def _to_block(block: epub.Paragraph | epub.Picture) -> Block:
    match block:
        case epub.Paragraph(text=text):
            return Paragraph(text)
        case epub.Picture(number=number):
            return Picture(PictureNumber(number))
