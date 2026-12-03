# ConnectHub

ConnectHub is a local chat app where users connected to the same server can exchange messages in real time across multiple rooms.

## What you can do

- Create an account, sign in, and join a chat room.
- See new messages and who is in the room without reloading the page.
- Read recent messages when you rejoin a room.

## How it works

The browser sends messages over HTTP. A Node.js server delivers new messages and presence updates to the room through Server-Sent Events (SSE). SQLite stores accounts, messages, and read receipts.

See the [README](README.md) for setup and testing instructions.
