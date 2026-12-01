import { createId } from '../utils/createId'

export const ActionTypes = {
  MESSAGE_SENT: 'message/sent',
  MESSAGE_LIKED: 'message/liked',
  /** Server-authoritative update, e.g. `{ id, likes }`. */
  MESSAGE_UPDATED: 'message/updated',
  CHAT_CLEARED: 'chat/cleared',
  STATE_HYDRATED: 'state/hydrated',
}

export const initialChatState = { messages: [] }

export function createMessage({ text, user, createdAt = Date.now(), id = createId() }) {
  return { id, user, text, createdAt, likes: 0 }
}

const isValidMessage = (message) =>
  message !== null &&
  typeof message === 'object' &&
  typeof message.id === 'string' &&
  typeof message.user === 'string' &&
  typeof message.text === 'string' &&
  Number.isFinite(message.createdAt) &&
  Number.isInteger(message.likes) &&
  message.likes >= 0

/** Validates untrusted (persisted) data and returns a safe chat state. */
export function sanitizeChatState(value) {
  if (!value || !Array.isArray(value.messages)) return initialChatState
  return { messages: value.messages.filter(isValidMessage) }
}

export function chatReducer(state, action) {
  switch (action.type) {
    case ActionTypes.MESSAGE_SENT: {
      const message = action.payload
      // Messages may arrive from the network: ignore malformed ones and duplicates.
      if (!isValidMessage(message)) return state
      if (state.messages.some((existing) => existing.id === message.id)) return state
      return { ...state, messages: [...state.messages, message] }
    }

    case ActionTypes.MESSAGE_UPDATED: {
      const { id, likes } = action.payload
      if (!Number.isInteger(likes) || likes < 0) return state
      return {
        ...state,
        messages: state.messages.map((message) =>
          message.id === id ? { ...message, likes } : message,
        ),
      }
    }

    case ActionTypes.MESSAGE_LIKED:
      return {
        ...state,
        messages: state.messages.map((message) =>
          message.id === action.payload.id
            ? { ...message, likes: message.likes + 1 }
            : message,
        ),
      }

    case ActionTypes.CHAT_CLEARED:
      return initialChatState

    case ActionTypes.STATE_HYDRATED:
      return sanitizeChatState(action.payload)

    default:
      return state
  }
}
