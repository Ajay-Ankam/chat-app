import { useCallback, useEffect, useReducer } from 'react'
import { STORAGE_KEY } from '../constants/chat'
import {
  ActionTypes,
  chatReducer,
  createMessage,
  initialChatState,
  sanitizeChatState,
} from '../state/chatReducer'
import { pickRandomUser } from '../utils/randomUser'
import { readJSON, writeJSON } from '../utils/storage'

const loadState = () => sanitizeChatState(readJSON(STORAGE_KEY, initialChatState))

export function useChat() {
  const [state, dispatch] = useReducer(chatReducer, undefined, loadState)

  // Persist every change.
  useEffect(() => {
    writeJSON(STORAGE_KEY, state)
  }, [state])

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY) return
      dispatch({
        type: ActionTypes.STATE_HYDRATED,
        payload: readJSON(STORAGE_KEY, initialChatState),
      })
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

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

  const clearChat = useCallback(() => {
    dispatch({ type: ActionTypes.CHAT_CLEARED })
  }, [])

  return { messages: state.messages, sendMessage, likeMessage, clearChat }
}
