import { SOCKET_URL } from '../constants/chat'
import { useLocalChat } from './useLocalChat'
import { useSocketChat } from './useSocketChat'

/**
 * The chat transport is chosen once, at module load:
 * - realtime (Socket.IO) when VITE_SOCKET_URL is configured
 * - local (localStorage) otherwise
 *
 * Both return the same shape:
 * `{ messages, sendMessage, likeMessage, clearChat, connection }`.
 */
export const useChat = SOCKET_URL ? useSocketChat : useLocalChat
