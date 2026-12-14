from unbound_audiobooks.main import create_app


def test_the_app_comes_together(tmp_path):
    app = create_app(data=tmp_path)

    assert "/api/downloads" in app.openapi()["paths"]
