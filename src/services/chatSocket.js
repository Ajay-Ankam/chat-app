import { io } from 'socket.io-client'

/**
 * Creates (but does not connect) a Socket.IO client for the chat server.
 * Kept in its own module so hooks can be tested with a fake socket.
 */
export function createChatSocket(url) {
  return io(url, {
    autoConnect: false,
    reconnectionDelayMax: 5000,
  })
}
