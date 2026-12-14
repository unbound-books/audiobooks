.PHONY: install dev frontend-dev build run test e2e

install:
	uv sync
	cd frontend && npm ci

# an open progress stream never ends by itself, so shutting down has to cut it
SERVE = uv run uvicorn unbound_audiobooks.main:app --timeout-graceful-shutdown 1

dev:
	$(SERVE) --port 8001 --reload --reload-dir src

frontend-dev:
	cd frontend && npm run dev

build:
	cd frontend && npm run build

# not on 8000, which is where unbound-books is
run: build
	$(SERVE) --host 0.0.0.0 --port 8001

test:
	uv run pytest

e2e:
	cd e2e && npm test
