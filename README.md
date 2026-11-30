# Team Chat

A single-page team chat built with React and Vite. Type a message, send it, and it appears in the thread under a randomly assigned team member. Every message can be liked, and the conversation is saved in the browser.

![Team Chat screenshot](docs/screenshot.png)

## Features

**Core**

- Message input with a send button. **Enter** sends and **Shift + Enter** adds a new line.
- Each message is assigned a random user from `Alan, Bob, Carol, Dean, Elin`.
- A like button at the right of every message, with a count that goes up on each click.

**Stretch goals**

- **Emoji picker**: search and categories. The emoji is inserted at the cursor, and the picker is lazy-loaded.
- **@mentions**: typing `@`, or clicking the **@** button, lists the members. Use ↑/↓ to move, Enter or Tab to pick and Esc to close. Mentions are highlighted in sent messages.

**Extras**

- Messages and likes are saved to `localStorage` and stay in sync across open tabs.
- Clear chat, with a confirmation.
- Consecutive messages from the same user are grouped, and the thread auto-scrolls to the newest message.
- Responsive layout, keyboard support, and accessibility labels for screen readers.

## Tech stack

| Concern | Choice                                    |
| ------- | ----------------------------------------- |
| Build   | Vite 8                                    |
| UI      | React 19 (JavaScript)                     |
| State   | `useReducer` and custom hooks             |
| Styling | CSS Modules and CSS custom properties     |
| Emoji   | `emoji-picker-react` (code-split)         |
| Testing | Vitest, React Testing Library, user-event |
| Quality | oxlint, Prettier, EditorConfig            |

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script               | Description                 |
| -------------------- | --------------------------- |
| `npm run dev`        | Start the dev server        |
| `npm run build`      | Production build to `dist/` |
| `npm run preview`    | Serve the production build  |
| `npm test`           | Run the test suite once     |
| `npm run test:watch` | Run tests in watch mode     |
| `npm run lint`       | Lint with oxlint            |
| `npm run format`     | Format with Prettier        |

## Project structure

```
src/
├── components/          # One folder per component (JSX + CSS Module + tests)
│   ├── Avatar/
│   ├── ChatHeader/
│   ├── EmojiPicker/     # Lazy-loaded emoji popover
│   ├── LikeButton/
│   ├── MentionList/     # @mention suggestions (listbox)
│   ├── MessageInput/    # Composer: emoji, mentions, keyboard handling
│   ├── MessageItem/
│   ├── MessageList/
│   ├── MessageText/     # Renders text with highlighted mentions
│   └── icons/
├── constants/           # Users, channel, storage key
├── hooks/               # useChat, useAutoScroll, useClickOutside
├── state/               # chatReducer (pure, unit-tested)
├── styles/              # Global reset and design tokens
├── utils/               # mentions, storage, insertAtCursor, ...
└── test/                # Test setup
```

## Design notes

- **State:** `chatReducer` is a pure function. Random user selection and timestamps happen in `createMessage()` before an action is dispatched, which keeps the reducer deterministic and easy to test.
- **Persistence:** `useChat` loads state lazily from `localStorage` under a versioned key, `chat-app:v1`. Stored data is validated before use, so corrupt or tampered data falls back to an empty chat. Storage errors (private mode, full quota) are caught, and the app keeps working in memory.
- **Performance:**
  - `MessageItem` is memoised and the callbacks are stable, so liking a message re-renders only that row.
  - The emoji picker (~90 KB gzipped) is code-split and loads on first open.
- **Accessibility:**
  - The thread is a `role="log"` live region.
  - Icon buttons have labels, and like buttons announce their count.
  - Mention suggestions use `listbox` with `aria-activedescendant`.

## Assignment

The original brief is in [docs/assignment.md](docs/assignment.md).
