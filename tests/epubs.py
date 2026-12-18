"""A small EPUB, put together the way the mirror does it."""

import io
import zipfile

CONTAINER = """<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles>
</container>"""


def _media_type(name: str) -> str:
    return "image/svg+xml" if name.endswith(".svg") else "image/jpeg"


def make_epub(documents: list[str], images: tuple[str, ...] = ()) -> bytes:
    """`documents` are the bodies in order, and `images` the names of the pictures."""
    items = "".join(
        f'<item id="d{i}" href="{i}.xhtml" media-type="application/xhtml+xml"/>'
        for i in range(len(documents))
    ) + "".join(
        f'<item id="i{n}" href="{name}" media-type="{_media_type(name)}"/>'
        for n, name in enumerate(images)
    )
    spine = "".join(f'<itemref idref="d{i}"/>' for i in range(len(documents)))

    content = io.BytesIO()
    with zipfile.ZipFile(content, "w") as archive:
        archive.writestr("mimetype", "application/epub+zip")
        archive.writestr("META-INF/container.xml", CONTAINER)
        archive.writestr(
            "OEBPS/content.opf",
            '<package xmlns="http://www.idpf.org/2007/opf"><manifest>'
            f"{items}</manifest><spine>{spine}</spine></package>",
        )
        for name in images:
            archive.writestr(f"OEBPS/{name}", b"not really a picture")
        for i, body in enumerate(documents):
            archive.writestr(
                f"OEBPS/{i}.xhtml",
                f'<html xmlns="http://www.w3.org/1999/xhtml"><body>{body}</body></html>',
            )
    return content.getvalue()


# a page and a picture
BOOK = make_epub(["<p>It was alive.</p>"], images=("figure.jpg",))
