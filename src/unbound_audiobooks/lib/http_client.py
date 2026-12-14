import json
import time
from collections.abc import Callable
from typing import Any

import httpx

TIMEOUT = 120
MAX_BYTES = 50 * 1024 * 1024
# how long a connection may stay silent
STALL_TIMEOUT = 30


class HttpError(Exception):
    def __init__(self, message: str, status: int | None = None):
        super().__init__(message)
        self.status = status


class HttpClient:
    """GET requests, limited in time and size, that don't follow redirects."""

    def __init__(
        self,
        timeout: float = TIMEOUT,
        max_bytes: int = MAX_BYTES,
        transport: httpx.BaseTransport | None = None,
    ):
        self._timeout = timeout
        self._max_bytes = max_bytes
        self._client = httpx.Client(
            timeout=STALL_TIMEOUT,
            transport=transport,
            # compressed answers don't say how large the file is
            headers={"Accept-Encoding": "identity"},
        )

    def get(
        self,
        url: str,
        timeout: float | None = None,
        on_progress: Callable[[int, int | None], None] = lambda received, total: None,
    ) -> bytes:
        """`timeout` is for the whole request, in seconds."""
        deadline = time.monotonic() + (self._timeout if timeout is None else timeout)

        try:
            with self._client.stream("GET", url) as response:
                status = response.status_code
                if status != 200:
                    raise HttpError(f"{url} answered {status}", status)

                return self._read(response, deadline, on_progress)
        except (httpx.HTTPError, httpx.InvalidURL) as error:
            raise HttpError(f"{url} could not be reached") from error

    def _read(
        self,
        response: httpx.Response,
        deadline: float,
        on_progress: Callable[[int, int | None], None],
    ) -> bytes:
        """The body, given up on if it gets too large or takes too long."""
        length = response.headers.get("Content-Length", "")
        total = int(length) if length.isdigit() else None
        content = bytearray()

        # counted as it arrives, as the announced length can't be trusted
        for chunk in response.iter_bytes():
            content += chunk
            if len(content) > self._max_bytes:
                raise HttpError(f"{response.url} is too large")
            if time.monotonic() >= deadline:
                raise HttpError(f"{response.url} took too long")
            on_progress(len(content), total)

        return bytes(content)

    def get_json(self, url: str, timeout: float | None = None) -> Any | None:
        """The answer, or nothing if there is nothing there."""
        try:
            return json.loads(self.get(url, timeout))
        except HttpError as error:
            if error.status == 404:
                return None
            raise
        except ValueError as error:
            raise HttpError(f"{url} did not answer with JSON") from error
