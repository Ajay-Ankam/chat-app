import { createId } from '../utils/createId'

export const ActionTypes = {
  MESSAGE_SENT: 'message/sent',
  MESSAGE_LIKED: 'message/liked',
}

export const initialChatState = { messages: [] }

export function createMessage({ text, user, createdAt = Date.now(), id = createId() }) {
  return { id, user, text, createdAt, likes: 0 }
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

    default:
      return state
  }
}
