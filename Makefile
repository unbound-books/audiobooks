.PHONY: install dev run test e2e

install:
	uv sync

# an open progress stream never ends by itself, so shutting down has to cut it
SERVE = uv run uvicorn unbound_audiobooks.main:app --timeout-graceful-shutdown 1

dev:
	$(SERVE) --port 8001 --reload --reload-dir src

run:
	$(SERVE) --host 0.0.0.0 --port 8000

test:
	uv run pytest

e2e:
	cd e2e && npm test
