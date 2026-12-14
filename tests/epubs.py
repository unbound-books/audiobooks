"""Small EPUBs, put together the way the mirror does it."""

import io
import zipfile

CONTAINER = """<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles>
</container>"""


def make_epub(documents: list[str], titles: list[tuple[str, str]]) -> bytes:
    """`documents` are the bodies in order, `titles` pair a label with `0.xhtml#id`."""
    items = "".join(
        f'<item id="d{i}" href="{i}.xhtml" media-type="application/xhtml+xml"/>'
        for i in range(len(documents))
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
        for i, body in enumerate(documents):
            archive.writestr(
                f"OEBPS/{i}.xhtml",
                f'<html xmlns="http://www.w3.org/1999/xhtml"><body>{body}</body></html>',
            )
    return content.getvalue()


# two chapters, the second spread over two documents, between licence notices
BOOK = make_epub(
    [
        '<div class="pg-boilerplate"><p>Licence</p></div>'
        '<div id="one"><h2>One</h2><p>It was\nalive.</p></div>',
        '<div id="two"><h2>Two</h2><p>Roses are red,<br/>violets blue.</p></div>',
        '<p>The <i>end</i>.</p><div class="pg-boilerplate"><p>More licence</p></div>',
    ],
    [("One", "0.xhtml#one"), ("Two", "1.xhtml#two")],
)
