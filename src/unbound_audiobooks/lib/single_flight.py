import threading
from collections.abc import Callable, Hashable
from concurrent.futures import Future


class SingleFlight:
    """Runs one task per key at a time. Others asking wait and share its outcome."""

    def __init__(self):
        self._flights: dict[Hashable, Future] = {}
        self._lock = threading.Lock()

    def run[T](self, key: Hashable, task: Callable[[], T]) -> T:
        flight, ours = self._join(key)
        if ours:
            self._fly(key, flight, task)
        return flight.result()

    def _join(self, key: Hashable) -> tuple[Future, bool]:
        """The flight for this key, and whether we are the ones to run it."""
        with self._lock:
            if key in self._flights:
                return self._flights[key], False
            self._flights[key] = flight = Future()
            return flight, True

    def _fly(self, key: Hashable, flight: Future, task: Callable) -> None:
        try:
            outcome, deliver = task(), flight.set_result
        except BaseException as error:
            outcome, deliver = error, flight.set_exception

        # free the key first, so that whoever asks next starts over
        with self._lock:
            del self._flights[key]
        deliver(outcome)
