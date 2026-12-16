"""The text of the books we keep."""

from unbound_audiobooks.core.domain.book import BookId, Chapter, Chapters
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.lib.epub import Section, read_sections

from .folder import FolderBookFiles

# the mirror's licence notices and the page numbers of the printed book
NOT_THE_BOOK = frozenset({"pg-boilerplate", "pagenum"})


class EpubBookTexts:
    def __init__(self, files: FolderBookFiles):
        self._files = files

    def chapters(self, book_id: BookId) -> Chapters:
        content = self._files.load(book_id)
        if content is None:
            raise BookUnavailable(f"Book {book_id} isn't downloaded")

        sections = read_sections(content, skip_classes=NOT_THE_BOOK)
        chapters = [_to_chapter(section) for section in sections]
        return Chapters([chapter for chapter in chapters if chapter.paragraphs])


def _to_chapter(section: Section) -> Chapter:
    blocks = section.blocks
    # the chapter opens with its own title, which we already have
    if blocks and blocks[0].heading:
        blocks = blocks[1:]
    return Chapter(section.title, [block.text for block in blocks])
