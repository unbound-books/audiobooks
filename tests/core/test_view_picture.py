import pytest

from tests.in_memory import InMemoryBookPictures
from unbound_audiobooks.core.domain.book import BookId
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.domain.picture import Image, PictureNumber
from unbound_audiobooks.core.use_cases.view_picture import ViewPicture

FIGURE = Image(b"figure", "image/png")


@pytest.fixture
def view_picture():
    return ViewPicture(InMemoryBookPictures({(BookId(84), PictureNumber(2)): FIGURE}))


def test_shows_a_picture_by_its_number(view_picture):
    assert view_picture.execute(BookId(84), PictureNumber(2)) == FIGURE


def test_there_are_no_other_pictures(view_picture):
    with pytest.raises(BookUnavailable):
        view_picture.execute(BookId(84), PictureNumber(1))


def test_there_is_no_picture_before_the_first():
    with pytest.raises(ValueError):
        PictureNumber(0)
