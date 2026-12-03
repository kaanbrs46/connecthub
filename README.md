# ConnectHub

A real-time, room-based chat application built with Node.js and browser Server-Sent Events (SSE). It demonstrates persistent messaging, streaming HTTP connections, presence and validation without any third-party runtime dependency.

## Run locally

Requires Node.js 22+. No npm install is needed.

```bash
npm start
npm test
```

Open http://127.0.0.1:3000 in two tabs. Join with different display names, switch channels and send messages. Messages persist in `data/messages.json` and the latest 100 per room are shown. Up to 3,000 recent messages are retained across rooms.

## Architecture

Browser POST → Node HTTP server → message store (atomic JSON file replacement) → SSE broadcast to clients in the same room. The server sends history and presence when clients connect, and heartbeats every 20 seconds. The browser reconnects automatically using EventSource.

| Endpoint | Function |
|---|---|
| GET `/api/rooms` | List channels |
| GET `/api/messages?room=general` | Room history |
| GET `/api/events?room=general&name=Alex` | SSE stream |
| POST `/api/messages` | Send `{room, name, text}` |

## Docker

```bash
docker build -t connecthub .
docker run --rm -p 127.0.0.1:3000:3000 -v connecthub-data:/app/data connecthub
```

## Design decisions and limitations

SSE is one-way; HTTP POST handles client-to-server traffic. This is a local single-process demonstration, not a secure messaging service. Nicknames are not authenticated, and there is no read-receipt feature, access control, rate limiting or end-to-end encryption. JSON persistence is suitable only for a small demo. A production evolution would use WebSocket or Socket.IO, authenticated sessions, PostgreSQL or MongoDB and a Redis pub/sub adapter.

## Tests

Node's built-in test runner checks validation, channel isolation, persistence across restart and an actual HTTP/SSE message exchange.
