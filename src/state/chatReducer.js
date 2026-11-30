import { createId } from '../utils/createId'

export const ActionTypes = {
  MESSAGE_SENT: 'message/sent',
  MESSAGE_LIKED: 'message/liked',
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
    case ActionTypes.MESSAGE_SENT:
      return { ...state, messages: [...state.messages, action.payload] }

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
