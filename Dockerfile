# syntax=docker/dockerfile:1

# the built files are the same on every platform, so this stage never runs emulated
FROM --platform=$BUILDPLATFORM node:22-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.13-slim
COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /usr/local/bin/uv
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
# dependencies first, so editing the code doesn't reinstall them
COPY pyproject.toml uv.lock README.md ./
RUN uv sync --frozen --no-dev --no-install-project
COPY src ./src
RUN uv sync --frozen --no-dev
COPY --from=frontend /frontend/dist ./frontend/dist

# books and shelves in /data, the voice model in /models: both belong in volumes
RUN useradd --create-home app && mkdir /data /models && chown app /data /models
USER app
ENV PATH="/app/.venv/bin:$PATH" DATA_DIR=/data HF_HOME=/models
EXPOSE 8001

# UNBOUND_BOOKS_URL has no default here, as localhost means nothing in a container
CMD ["uvicorn", "unbound_audiobooks.main:app", "--host", "0.0.0.0", "--port", "8001", "--timeout-graceful-shutdown", "1"]
