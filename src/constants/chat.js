import { DEFAULT_CHANNEL, MAX_MESSAGE_LENGTH } from '../../shared/protocol.js'

export { MAX_MESSAGE_LENGTH }

export const CHANNEL_NAME = DEFAULT_CHANNEL

/** Bump the version when the persisted shape changes. */
export const STORAGE_KEY = 'chat-app:v1'

/**
 * Realtime chat server. When unset, the app runs in local mode (localStorage only).
 * Set via VITE_SOCKET_URL — see .env.development / .env.example.
 */
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || ''

/** How long to wait for the server to acknowledge a request. */
export const SOCKET_ACK_TIMEOUT_MS = 5000
