.PHONY: install dev run

install:
	uv sync

dev:
	uv run fastapi dev main.py --port 8001

run:
	uv run fastapi run main.py
