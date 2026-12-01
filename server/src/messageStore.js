/**
 * In-memory message history, kept per channel and capped at `limit`.
 * Swap this for a database-backed store without touching the socket handlers.
 */
export function createMessageStore({ limit = 200 } = {}) {
  const channels = new Map()

  const list = (channel) => channels.get(channel) ?? []

  return {
    list,

    add(channel, message) {
      channels.set(channel, [...list(channel), message].slice(-limit))
      return message
    },

    like(channel, id) {
      const message = list(channel).find((item) => item.id === id)
      if (!message) return null
      message.likes += 1
      return message
    },

    clear(channel) {
      channels.delete(channel)
    },
  }
}
