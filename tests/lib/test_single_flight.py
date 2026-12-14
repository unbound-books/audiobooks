from concurrent.futures import ThreadPoolExecutor
from threading import Event

import pytest

from unbound_audiobooks.lib.single_flight import SingleFlight


@pytest.mark.parametrize("fails", [False, True])
def test_whoever_asks_meanwhile_waits_and_shares_the_outcome(fails):
    flights, started, release, runs = SingleFlight(), Event(), Event(), []

    def task():
        runs.append(1)
        started.set()
        assert release.wait(5)
        if fails:
            raise ValueError("no")
        return "yes"

    with ThreadPoolExecutor() as threads:
        first = threads.submit(flights.run, "key", task)
        assert started.wait(5)
        second = threads.submit(flights.run, "key", task)
        with pytest.raises(TimeoutError):
            second.result(0.1)
        release.set()

    outcomes = [f.exception() or f.result() for f in (first, second)]
    assert outcomes[0] is outcomes[1]
    assert runs == [1]


def test_runs_again_once_finished_and_keys_do_not_wait_for_each_other():
    flights = SingleFlight()

    assert flights.run("a", lambda: flights.run("b", lambda: 1)) == 1
    assert flights.run("a", lambda: 2) == 2
