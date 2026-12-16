"""What more than one router takes."""

from typing import Annotated

from fastapi import Depends, Path

from unbound_audiobooks.core.domain.book import BookId


def _book_id(book_id: Annotated[int, Path(ge=1, lt=2**63)]) -> BookId:
    # the upper limit is what the database can hold
    return BookId(book_id)


BookIdParam = Annotated[BookId, Depends(_book_id)]
