import { useCallback, useReducer } from 'react'
import {
  ActionTypes,
  chatReducer,
  createMessage,
  initialChatState,
} from '../state/chatReducer'
import { pickRandomUser } from '../utils/randomUser'

export function useChat() {
  const [state, dispatch] = useReducer(chatReducer, initialChatState)

  const sendMessage = useCallback((rawText) => {
    const text = rawText.trim()
    if (!text) return false

    dispatch({
      type: ActionTypes.MESSAGE_SENT,
      payload: createMessage({ text, user: pickRandomUser() }),
    })
    return true
  }, [])

  const likeMessage = useCallback((id) => {
    dispatch({ type: ActionTypes.MESSAGE_LIKED, payload: { id } })
  }, [])

  return { messages: state.messages, sendMessage, likeMessage }
}
