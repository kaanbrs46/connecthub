# ConnectHub

[![CI](https://github.com/kaanbrs46/connecthub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kaanbrs46/connecthub/actions/workflows/ci.yml)

[English introduction](INTRO.en.md) · [Türkçe tanıtım](INTRO.tr.md)

A room-based chat app with real-time messages, presence, and read counts.

## Screenshot

![ConnectHub chat room](docs/screenshot.png)

## Architecture

```mermaid
flowchart LR
    Browser[Chat browser] -->|HTTP requests| Node[Node.js server]
    Node -->|SSE updates| Browser
    Node --> DB[(SQLite)]
    Node --> Sessions[In-memory sessions]
```

## Run locally

Use Node.js 22 or later. Run `npm start` and open http://127.0.0.1:3000. Create an account with a local test password of at least 10 characters. Open a private window and create a second account to try live delivery and read counts.

For Docker, run `docker build -t connecthub .` and `docker run --rm -p 127.0.0.1:3000:3000 -v connecthub-data:/app/data connecthub`.

## Design notes

Messages, accounts, and read receipts are stored in SQLite. Existing `data/messages.json` is imported once on startup. Sessions are stored in memory, so restarting signs users out. Passwords use salted scrypt hashes. The browser sends messages over HTTP and receives messages, presence, and read receipts over Server-Sent Events. Read counts represent messages rendered in a visible chat window.

The default listener binds to loopback. If placing the app behind an HTTPS proxy, set `CHAT_SECURE_COOKIE=1`.

## Tests

Run `npm test` for message isolation, persistence, authenticated HTTP and SSE delivery, and idempotent read receipts.

## License

[MIT](LICENSE)
