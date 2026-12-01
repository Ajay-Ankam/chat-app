/**
 * Socket.IO contract shared by the React client and the Express server.
 * Keeping it in one place means both sides can never drift apart.
 */

export const Events = {
  // client → server
  CHANNEL_SUBSCRIBE: 'channel:subscribe',
  CHANNEL_UNSUBSCRIBE: 'channel:unsubscribe',
  MESSAGE_SEND: 'message:send',
  MESSAGE_LIKE: 'message:like',
  CHAT_CLEAR: 'chat:clear',

  // server → subscribers
  CHAT_HISTORY: 'chat:history',
  MESSAGE_NEW: 'message:new',
  MESSAGE_UPDATED: 'message:updated',
  CHAT_CLEARED: 'chat:cleared',
  PRESENCE: 'presence:update',
}

export const USERS = ['Alan', 'Bob', 'Carol', 'Dean', 'Elin']

export const DEFAULT_CHANNEL = 'general'
export const MAX_MESSAGE_LENGTH = 1000

const CHANNEL_PATTERN = /^[a-z0-9-]{1,32}$/

export const isValidChannel = (channel) =>
  typeof channel === 'string' && CHANNEL_PATTERN.test(channel)
