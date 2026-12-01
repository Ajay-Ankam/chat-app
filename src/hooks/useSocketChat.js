import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { Events } from '../../shared/protocol.js'
import { CHANNEL_NAME, SOCKET_ACK_TIMEOUT_MS, SOCKET_URL } from '../constants/chat'
import { createChatSocket } from '../services/chatSocket'
import { ActionTypes, chatReducer, initialChatState } from '../state/chatReducer'

export const ConnectionStatus = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
}

/**
 * Realtime chat over Socket.IO.
 * Subscribes to `channel` and applies everything the server publishes to it.
 * The server is the source of truth for users, ids and like counts.
 */
export function useSocketChat({ url = SOCKET_URL, channel = CHANNEL_NAME } = {}) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState)
  const [status, setStatus] = useState(ConnectionStatus.CONNECTING)
  const [online, setOnline] = useState(0)
  const [error, setError] = useState(null)
  const socketRef = useRef(null)

  useEffect(() => {
    const socket = createChatSocket(url)
    socketRef.current = socket

    // Only react to events for the channel we subscribed to.
    const forChannel = (handler) => (payload) => {
      if (payload?.channel === channel) handler(payload)
    }

    // (Re)subscribe on every connect — the server replies with fresh history,
    // so anything missed while offline is caught up.
    socket.on('connect', () => {
      setStatus(ConnectionStatus.CONNECTED)
      setError(null)
      socket.emit(Events.CHANNEL_SUBSCRIBE, { channel })
    })
    socket.on('disconnect', () => setStatus(ConnectionStatus.DISCONNECTED))
    socket.on('connect_error', () => setStatus(ConnectionStatus.DISCONNECTED))

    socket.on(
      Events.CHAT_HISTORY,
      forChannel(({ messages }) =>
        dispatch({ type: ActionTypes.STATE_HYDRATED, payload: { messages } }),
      ),
    )
    socket.on(
      Events.MESSAGE_NEW,
      forChannel(({ message }) =>
        dispatch({ type: ActionTypes.MESSAGE_SENT, payload: message }),
      ),
    )
    socket.on(
      Events.MESSAGE_UPDATED,
      forChannel(({ message }) =>
        dispatch({ type: ActionTypes.MESSAGE_UPDATED, payload: message }),
      ),
    )
    socket.on(
      Events.CHAT_CLEARED,
      forChannel(() => dispatch({ type: ActionTypes.CHAT_CLEARED })),
    )
    socket.on(
      Events.PRESENCE,
      forChannel(({ online: count }) => setOnline(count)),
    )

    socket.connect()

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
    }
  }, [url, channel])

  /** Emits with an acknowledgement timeout and surfaces failures as `error`. */
  const request = useCallback((event, payload) => {
    const socket = socketRef.current
    if (!socket?.connected) return false

    socket
      .timeout(SOCKET_ACK_TIMEOUT_MS)
      .emit(event, payload, (timeoutError, response) => {
        if (timeoutError) setError('The server did not respond. Please try again.')
        else if (!response?.ok) setError(response?.error ?? 'Request failed')
        else setError(null)
      })
    return true
  }, [])

  const sendMessage = useCallback(
    (rawText) => {
      const text = rawText.trim()
      if (!text) return false
      return request(Events.MESSAGE_SEND, { channel, text })
    },
    [channel, request],
  )

  const likeMessage = useCallback(
    (id) => {
      request(Events.MESSAGE_LIKE, { channel, id })
    },
    [channel, request],
  )

  const clearChat = useCallback(() => {
    request(Events.CHAT_CLEAR, { channel })
  }, [channel, request])

  return {
    messages: state.messages,
    sendMessage,
    likeMessage,
    clearChat,
    connection: { mode: 'realtime', status, online, error },
  }
}
