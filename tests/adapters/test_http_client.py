import httpx
import pytest

from unbound_audiobooks.adapters.books.http_client import HttpClient, HttpError


def client(response: httpx.Response, **limits) -> HttpClient:
    return HttpClient(transport=httpx.MockTransport(lambda request: response), **limits)


def test_reads_json_and_finds_nothing_on_a_404():
    assert client(httpx.Response(200, json={"a": 1})).get_json("http://x") == {"a": 1}
    assert client(httpx.Response(404)).get_json("http://x") is None


def test_gives_up_after_the_timeout_which_a_request_can_change():
    slow = client(httpx.Response(200, content=b"text"), timeout=0)

    with pytest.raises(HttpError, match="too long"):
        slow.get("http://x")
    assert slow.get("http://x", timeout=60) == b"text"
