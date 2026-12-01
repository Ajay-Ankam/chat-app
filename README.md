# Team Chat

A single-page team chat built with React and Vite, with a realtime **Express + Socket.IO** server. Type a message and it appears in the thread under a randomly assigned team member, in every connected browser at once. Every message can be liked, and like counts update for everyone.

![Team Chat screenshot](docs/screenshot.png)

## Features

**Core**

- Message input with a send button. **Enter** sends and **Shift + Enter** adds a new line.
- Each message is assigned a random user from `Alan, Bob, Carol, Dean, Elin`.
- A like button at the right of every message, with a count that goes up on each click.

**Stretch goals (all three)**

- **Emoji picker**: search and categories. The emoji is inserted at the cursor, and the picker is lazy-loaded.
- **@mentions**: typing `@`, or clicking the **@** button, lists the members. Use ↑/↓ to move, Enter or Tab to pick and Esc to close. Mentions are highlighted in sent messages.
- **Realtime with Socket.IO publish/subscribe**: an Express server. Clients subscribe to a channel, and the server publishes messages, likes, clears and presence to every subscriber.

**Extras**

- A live connection indicator: _Live · N online_, _Connecting…_ or _Offline · reconnecting…_.
- Automatic reconnects that resubscribe and catch up on missed messages. Drafts are kept while offline.
- A **local mode** that needs no server: the chat is saved to `localStorage` and synced across tabs.
- Clear chat, message grouping, auto-scroll, a responsive layout and accessibility labels.

## Getting started

Requires Node.js 22.9 or later.

```bash
npm install        # installs the client and the server (npm workspaces)
npm run dev        # client on http://localhost:5173, server on http://localhost:3001
```

Open the app in two browser windows to watch messages and likes sync in real time.

### Modes

The client picks a transport from `VITE_SOCKET_URL`:

| `VITE_SOCKET_URL`                                           | Mode         | Behaviour                                    |
| ----------------------------------------------------------- | ------------ | -------------------------------------------- |
| set (`.env.development` sets it to `http://localhost:3001`) | **Realtime** | Socket.IO; the server is the source of truth |
| empty                                                       | **Local**    | `localStorage` only; no server needed        |

The two modes expose the same `useChat()` interface, so the UI components don't know which one is in use.

### Configuration

| Where         | Variable          | Default                 | Purpose                                |
| ------------- | ----------------- | ----------------------- | -------------------------------------- |
| client        | `VITE_SOCKET_URL` | _(empty: local mode)_   | Chat server URL                        |
| `server/.env` | `PORT`            | `3001`                  | Server port                            |
| `server/.env` | `CLIENT_ORIGIN`   | `http://localhost:5173` | Allowed CORS origins (comma-separated) |
| `server/.env` | `HISTORY_LIMIT`   | `200`                   | Messages kept in memory per channel    |

See `.env.example` and `server/.env.example`.

## Scripts

| Script               | Description                                   |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Run the client and server together            |
| `npm run dev:client` | Run the Vite dev server only                  |
| `npm run dev:server` | Run the chat server only (restarts on change) |
| `npm start`          | Start the chat server (production)            |
| `npm run build`      | Production build of the client to `dist/`     |
| `npm test`           | Run client and server tests                   |
| `npm run lint`       | Lint with oxlint                              |
| `npm run format`     | Format with Prettier                          |

## Realtime protocol

The event names and limits live in [`shared/protocol.js`](shared/protocol.js), which both the client and the server import.

| Direction                | Event                 | Payload                               | Notes                                             |
| ------------------------ | --------------------- | ------------------------------------- | ------------------------------------------------- |
| client → server          | `channel:subscribe`   | `{ channel }`                         | Joins the channel's room and receives its history |
| client → server          | `channel:unsubscribe` | `{ channel }`                         | Leaves the room                                   |
| client → server          | `message:send`        | `{ channel, text }`                   | Validated; the server assigns id, user and time   |
| client → server          | `message:like`        | `{ channel, id }`                     | The server owns the count                         |
| client → server          | `chat:clear`          | `{ channel }`                         |                                                   |
| server → subscriber      | `chat:history`        | `{ channel, messages }`               | Sent on every (re)subscribe                       |
| server → all subscribers | `message:new`         | `{ channel, message }`                |                                                   |
| server → all subscribers | `message:updated`     | `{ channel, message: { id, likes } }` |                                                   |
| server → all subscribers | `chat:cleared`        | `{ channel }`                         |                                                   |
| server → all subscribers | `presence:update`     | `{ channel, online }`                 | On every subscribe, unsubscribe and disconnect    |

Every client → server event accepts an acknowledgement callback and replies with `{ ok: true }` or `{ ok: false, error }`. The client waits up to 5 seconds and shows failures inline.

## Project structure

```
├── shared/
│   └── protocol.js          # Event names, users, limits (client + server)
├── server/                  # Express + Socket.IO (npm workspace)
│   └── src/
│       ├── index.js             # Entry: listen, graceful shutdown
│       ├── createChatServer.js  # Express app (/health), HTTP server, Socket.IO
│       ├── chatHandlers.js      # Publish/subscribe handlers and validation
│       ├── messageStore.js      # In-memory history per channel (capped)
│       └── config.js            # Environment configuration
└── src/                     # React client
    ├── components/          # One folder per component (JSX + CSS Module + tests)
    ├── constants/
    ├── hooks/
    │   ├── useChat.js           # Picks the realtime or local transport
    │   ├── useSocketChat.js     # Socket.IO transport
    │   ├── useLocalChat.js      # localStorage transport
    │   └── ...
    ├── services/chatSocket.js   # socket.io-client factory
    ├── state/chatReducer.js     # Pure reducer shared by both transports
    ├── styles/
    ├── utils/
    └── test/                    # Test setup and FakeSocket
```

## Design notes

- **Publish/subscribe:**
  - Each channel is a Socket.IO room. A client subscribes by joining the room, and the server publishes with `io.to(channel).emit(...)`, so only that channel's subscribers receive the event.
  - The client also ignores events for channels it isn't subscribed to.
- **The server is the source of truth:**
  - It trims and validates text (empty or over 1,000 characters is rejected), assigns the random user, the id and the timestamp, and owns like counts.
  - Clients render what the server publishes, so every window sees the same state.
- **Reconnects:**
  - Socket.IO reconnects automatically.
  - On every connect the client subscribes again and receives fresh history, so missed events are caught up without replaying them.
  - While offline, sending is paused, but typing still works.
- **Hardening:**
  - CORS is limited to `CLIENT_ORIGIN`, and `maxHttpBufferSize` is 16 KB.
  - Channel names are validated, and a client must be subscribed to a channel before it can publish to it.
  - The server exposes `GET /health` and shuts down cleanly on SIGINT and SIGTERM.
- **Storage:**
  - The server keeps history **in memory**, so it resets when the server restarts. This follows the brief's "no persistent storage" scope.
  - `createMessageStore` is the single place to plug in a database later.
- **Testing:**
  - The server tests start the real server on a random port and connect real `socket.io-client` sockets.
  - The client tests use an in-memory `FakeSocket`.
  - Vitest runs the two as separate projects (`node` and `jsdom`).
- **State:** both transports feed the same pure `chatReducer`. Incoming network messages are validated, and duplicates are ignored.
- **Performance:**
  - `MessageItem` is memoised, so a like re-renders only its own row.
  - The emoji picker (~90 KB gzipped) is code-split and loads on first open.

## Assignment

The original brief is in [docs/assignment.md](docs/assignment.md).
