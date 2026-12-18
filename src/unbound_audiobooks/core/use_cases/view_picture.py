from ..domain.book import BookId
from ..domain.picture import Image, PictureNumber
from ..ports import BookPictures


class ViewPicture:
    def __init__(self, pictures: BookPictures):
        self._pictures = pictures

    def execute(self, book_id: BookId, number: PictureNumber) -> Image:
        return self._pictures.picture(book_id, number)
