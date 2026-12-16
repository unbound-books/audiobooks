import pytest

from tests.catalog_books import COOKERY, EMMA, PERSUASION, SAMPLE, summary
from tests.in_memory import InMemoryBookCatalog
from unbound_audiobooks.core.domain.book import FEATURED_GENRES, BookId
from unbound_audiobooks.core.domain.errors import BookUnavailable
from unbound_audiobooks.core.use_cases.view_genres import ViewGenres
from unbound_audiobooks.core.use_cases.view_popular import ViewPopular
from unbound_audiobooks.core.use_cases.view_similar import ViewSimilar


@pytest.fixture
def catalog():
    return InMemoryBookCatalog(*SAMPLE)


def test_the_popular_books_are_the_most_downloaded(catalog):
    assert [book.id.value for book in ViewPopular(catalog).execute()] == [
        345,
        158,
        105,
        10,
    ]


def test_shows_the_featured_genres_in_order(catalog):
    genres = ViewGenres(catalog).execute()

    assert tuple(genres) == FEATURED_GENRES
    assert genres["Novels"] == [summary(EMMA), summary(PERSUASION)]


def test_there_are_similar_books_for_each_genre_without_the_book(catalog):
    assert ViewSimilar(catalog).execute(EMMA.id) == {
        "Novels": [summary(PERSUASION)],
        "Romance": [summary(PERSUASION)],
    }


def test_a_book_without_a_genre_has_nothing_similar(catalog):
    assert ViewSimilar(catalog).execute(COOKERY.id) == {}


def test_there_is_nothing_similar_to_an_unknown_book(catalog):
    with pytest.raises(BookUnavailable):
        ViewSimilar(catalog).execute(BookId(999))
