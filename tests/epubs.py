"""Small EPUBs, put together the way the mirror does it."""

import io
import zipfile

CONTAINER = """<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles>
</container>"""


def _media_type(name: str) -> str:
    return "image/svg+xml" if name.endswith(".svg") else "image/jpeg"


def make_epub(
    documents: list[str],
    titles: list[tuple[str, str]],
    images: tuple[str, ...] = (),
) -> bytes:
    """`documents` are the bodies in order, `titles` pair a label with `0.xhtml#id`.

    `images` are the names of the pictures the book lists, in order.
    """
    items = "".join(
        f'<item id="d{i}" href="{i}.xhtml" media-type="application/xhtml+xml"/>'
        for i in range(len(documents))
    ) + "".join(
        f'<item id="i{n}" href="{name}" media-type="{_media_type(name)}"/>'
        for n, name in enumerate(images)
    )
    spine = "".join(f'<itemref idref="d{i}"/>' for i in range(len(documents)))
    points = "".join(
        f'<navPoint><navLabel><text>{label}</text></navLabel><content src="{src}"/></navPoint>'
        for label, src in titles
    )

    content = io.BytesIO()
    with zipfile.ZipFile(content, "w") as archive:
        archive.writestr("mimetype", "application/epub+zip")
        archive.writestr("META-INF/container.xml", CONTAINER)
        archive.writestr(
            "OEBPS/content.opf",
            '<package xmlns="http://www.idpf.org/2007/opf"><manifest>'
            '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>'
            f"{items}</manifest><spine>{spine}</spine></package>",
        )
        archive.writestr(
            "OEBPS/toc.ncx",
            f'<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap>{points}</navMap></ncx>',
        )
        for name in images:
            archive.writestr(f"OEBPS/{name}", b"not really a picture")
        for i, body in enumerate(documents):
            archive.writestr(
                f"OEBPS/{i}.xhtml",
                f'<html xmlns="http://www.w3.org/1999/xhtml"><body>{body}</body></html>',
            )
    return content.getvalue()


# the page the mirror adds for each picture, which shows it alone
PICTURE_PAGE = (
    '<div><img class="x-ebookmaker-wrapper" src="figure.jpg"/><br/>'
    '<a href="1.xhtml">back</a></div>'
)

# two chapters, the second spread over two documents, between licence notices,
# with a picture in it and the page of that picture at the end
BOOK = make_epub(
    [
        '<div class="pg-boilerplate"><p>Licence</p></div>'
        '<div id="one"><h2>One</h2><p>It was\nalive.</p></div>',
        '<div id="two"><h2>Two</h2><p>Roses are red,<br/>violets blue.</p>'
        '<img src="figure.jpg"/></div>',
        '<p>The <i>end</i>.</p><div class="pg-boilerplate"><p>More licence</p></div>',
        PICTURE_PAGE,
    ],
    [("One", "0.xhtml#one"), ("Two", "1.xhtml#two")],
    images=("figure.jpg",),
)
