.PHONY: install dev run test

install:
	uv sync

dev:
	uv run fastapi dev src/unbound_audiobooks/main.py --port 8001

run:
	uv run fastapi run src/unbound_audiobooks/main.py

test:
	uv run pytest
