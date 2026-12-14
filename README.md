# Unbound Audiobooks

A self-hosted app for public domain books. Find a book, download it, then read
it or have an AI voice read it to you, and pick up where you left off.

It gets its catalog from [Unbound Books](https://github.com/unbound-books/books),
which has to be running.

![The home page, with a featured book above a row of novels](docs/home.jpg)

## Requirements

- [uv](https://docs.astral.sh/uv/), which also takes care of Python 3.13
- [Node.js](https://nodejs.org/) 20.19 or later in the 20 series, or 22.12 or later
- [Unbound Books](https://github.com/unbound-books/books)
- An internet connection, to download books and, the first time, the voice

It has only been tried on macOS. Minimum hardware hasn't been measured yet.

## Getting started

First start Unbound Books, following its README. It listens on port 8000.

Then, here:

```bash
make install
make run
```

Open http://127.0.0.1:8001. `make run` builds the frontend and serves it
together with the API.

It listens on every network interface and has no authentication, so keep it on
a network you trust.

The first time something is read aloud, the voice model
([Kitten TTS Nano](https://huggingface.co/KittenML/kitten-tts-2-nano), English
only) is downloaded, so the first sentence takes longer.

## Settings

Set as environment variables:

| Variable | Default | What it is |
|---|---|---|
| `UNBOUND_BOOKS_URL` | `http://127.0.0.1:8000` | Where Unbound Books is |
| `DATA_DIR` | `data` | Where downloaded books and your shelves are kept |
| `FRONTEND_DIR` | `frontend/dist` | The built frontend to serve |

## Development

Run these in two terminals, next to Unbound Books:

```bash
make dev            # the API, on port 8001
make frontend-dev   # the frontend, on port 5173
```

Then open http://localhost:5173. Both reload as you edit.

`make dev` and `make run` use the same port, so run one at a time.

### Tests

```bash
make test                     # backend, downloads the voice model the first time
(cd frontend && npm test)     # frontend
```

The end-to-end tests bring their own stand-in for Unbound Books. Set them up
once, then run them:

```bash
(cd e2e && npm install && npx playwright install chromium)
make e2e
```

### Layout

| Folder | What's in it |
|---|---|
| `src/` | The backend: ports and adapters |
| `frontend/` | The React app |
| `e2e/` | End-to-end tests |
| `etc/bruno/` | Example requests, for [Bruno](https://www.usebruno.com/) |

The rules the code follows are in [AGENTS.md](AGENTS.md) and
[frontend/AGENTS.md](frontend/AGENTS.md).
