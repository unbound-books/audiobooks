import pytest

from tests.epubs import make_epub
from unbound_audiobooks.lib.epub import Block, EpubError, Section, read_sections


def test_splits_the_text_where_the_table_of_contents_says():
    book = make_epub(
        ['<p>Before.</p><h2 id="a">A</h2><p>W<small>HEN</small> it\nrains.</p>'],
        [("Chapter A", "0.xhtml#a")],
    )

    assert read_sections(book) == [
        Section("Beginning", [Block("Before.")]),
        Section("Chapter A", [Block("A", heading=True), Block("WHEN it rains.")]),
    ]


def test_keeps_line_breaks_and_leaves_out_what_is_not_text():
    book = make_epub(
        [
            '<div class="poem"><span>One,</span><br/>\n<span>two.</span></div>'
            '<table><tr><td>Contents</td></tr></table><p class="skip x">Gone</p>'
        ],
        [],
    )

    sections = read_sections(book, skip_classes=frozenset({"skip"}))

    assert sections == [Section("Beginning", [Block("One,\ntwo.")])]


def test_refuses_what_is_not_an_epub():
    with pytest.raises(EpubError):
        read_sections(b"just text")
