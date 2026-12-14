from fastapi.testclient import TestClient

from unbound_audiobooks.main import create_app


def test_the_app_comes_together(tmp_path):
    app = create_app(data=tmp_path)

    assert "/api/downloads" in app.openapi()["paths"]


def test_serves_the_built_frontend_next_to_the_api(tmp_path):
    (tmp_path / "index.html").write_text("<title>Unbound</title>")
    app = create_app(data=tmp_path / "data", frontend=tmp_path)
    client = TestClient(app)

    assert client.get("/").text == "<title>Unbound</title>"
    assert client.get("/api/").json() == {"message": "Hello from Unbound Audiobooks"}
    assert client.get("/api/nothing").status_code == 404


def test_runs_without_a_built_frontend(tmp_path):
    client = TestClient(create_app(data=tmp_path, frontend=tmp_path / "missing"))

    assert client.get("/api/").status_code == 200
    assert client.get("/").status_code == 404
