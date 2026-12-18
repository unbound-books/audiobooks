import io

import pytest

from tests.epubs import PICTURE_PAGE, make_epub
from unbound_audiobooks.lib.epub import (
    EpubError,
    Image,
    Paragraph,
    Picture,
    Section,
    read_picture,
    read_sections,
)


def test_splits_the_text_where_the_table_of_contents_says():
    book = make_epub(
        ['<p>Before.</p><h2 id="a">A</h2><p>W<small>HEN</small> it\nrains.</p>'],
        [("Chapter A", "0.xhtml#a")],
    )

    assert read_sections(book) == [
        Section("Beginning", [Paragraph("Before.")]),
        Section(
            "Chapter A", [Paragraph("A", heading=True), Paragraph("WHEN it rains.")]
        ),
    ]


def test_keeps_line_breaks_and_leaves_out_what_is_not_text():
    book = make_epub(
        [
            '<div class="poem"><span>One,</span><br/>\n<span>two.</span></div>'
            '<script>gone()</script><p class="skip x">Gone</p>'
            "<!-- Page 4 -->"
        ],
        [],
    )

    sections = read_sections(book, skip_classes=frozenset({"skip"}))

    assert sections == [Section("Beginning", [Paragraph("One,\ntwo.")])]


def test_reads_a_table_as_a_line_for_each_row():
    book = make_epub(
        [
            "<p>Thus:</p>"
            "<table><tbody>"
            "<tr><td> </td><td>2. Q - Kt 3 ch</td><td>K - R 1</td></tr>"
            "<tr><td>3. B × P mate.</td><td></td></tr>"
            "</tbody></table>"
            "<p>After.</p>"
        ],
        [],
    )

    assert read_sections(book) == [
        Section(
            "Beginning",
            [
                Paragraph("Thus:"),
                Paragraph("2. Q - Kt 3 ch K - R 1\n3. B × P mate."),
                Paragraph("After."),
            ],
        )
    ]


def test_numbers_the_pictures_by_their_place_among_the_images_of_the_book():
    book = make_epub(
        ['<p>See</p><img src="b.jpg"/><p>and</p><div><img src="a.jpg"/></div>'],
        [],
        images=("a.jpg", "b.jpg"),
    )

    assert read_sections(book) == [
        Section(
            "Beginning",
            [Paragraph("See"), Picture(2), Paragraph("and"), Picture(1)],
        )
    ]


def test_leaves_out_pictures_that_the_book_does_not_hold():
    book = make_epub(['<p>Look</p><img src="https://example.com/x.jpg"/>'], [])

    assert read_sections(book) == [Section("Beginning", [Paragraph("Look")])]


def test_leaves_out_the_documents_that_have_one_of_the_marks_given():
    book = make_epub(
        ["<p>Text.</p>", PICTURE_PAGE], [], images=("figure.jpg",)
    )

    sections = read_sections(book, skip_pages=frozenset({"x-ebookmaker-wrapper"}))

    assert sections == [Section("Beginning", [Paragraph("Text.")])]


def test_reads_markup_that_is_not_strict_xml():
    book = make_epub(
        ["<p>A&nbsp;B &mdash; C</p><p>Roses<br>violets<p>last"], []
    )

    assert read_sections(book) == [
        Section(
            "Beginning",
            [Paragraph("A B — C"), Paragraph("Roses\nviolets"), Paragraph("last")],
        )
    ]


def test_reads_a_picture_by_its_number():
    book = make_epub([], [], images=("a.jpg", "b.jpg"))

    assert read_picture(io.BytesIO(book), 2) == Image(
        b"not really a picture", "image/jpeg"
    )


def test_an_svg_is_not_a_picture():
    book = make_epub(
        ['<img src="a.svg"/><p>text</p><img src="b.jpg"/>'], [], images=("a.svg", "b.jpg")
    )

    assert read_sections(book) == [
        Section("Beginning", [Paragraph("text"), Picture(1)])
    ]
    assert read_picture(io.BytesIO(book), 1).media_type == "image/jpeg"
    assert read_picture(io.BytesIO(book), 2) is None


def test_has_no_picture_the_book_does_not_list():
    book = make_epub([], [], images=("a.jpg",))

    assert read_picture(io.BytesIO(book), 0) is None
    assert read_picture(io.BytesIO(book), 2) is None


def test_refuses_what_is_not_an_epub():
    with pytest.raises(EpubError):
        read_sections(b"just text")
    with pytest.raises(EpubError):
        read_picture(io.BytesIO(b"just text"), 1)
