import { randomUUID } from 'node:crypto'
import {
  Events,
  isValidChannel,
  MAX_MESSAGE_LENGTH,
  USERS,
} from '../../shared/protocol.js'

const pickRandomUser = () => USERS[Math.floor(Math.random() * USERS.length)]

/** Replies through the Socket.IO acknowledgement callback, if the client sent one. */
const reply = (ack, response) => {
  if (typeof ack === 'function') ack(response)
}

const fail = (ack, error) => reply(ack, { ok: false, error })

/**
 * Publish/subscribe chat over Socket.IO rooms:
 * clients subscribe to a channel (room) and the server publishes every
 * change in that channel to all of its subscribers.
 */
export function registerChatHandlers(
  io,
  { store, pickUser = pickRandomUser, now = Date.now, createId = randomUUID },
) {
  const publishPresence = (channel) => {
    const online = io.sockets.adapter.rooms.get(channel)?.size ?? 0
    io.to(channel).emit(Events.PRESENCE, { channel, online })
  }

  io.on('connection', (socket) => {
    const isSubscribed = (channel) => isValidChannel(channel) && socket.rooms.has(channel)

    socket.on(Events.CHANNEL_SUBSCRIBE, (payload, ack) => {
      const channel = payload?.channel
      if (!isValidChannel(channel)) return fail(ack, 'Invalid channel')

      socket.join(channel)
      socket.emit(Events.CHAT_HISTORY, { channel, messages: store.list(channel) })
      publishPresence(channel)
      return reply(ack, { ok: true })
    })

    socket.on(Events.CHANNEL_UNSUBSCRIBE, (payload, ack) => {
      const channel = payload?.channel
      if (!isSubscribed(channel)) return fail(ack, 'Not subscribed to channel')

      socket.leave(channel)
      publishPresence(channel)
      return reply(ack, { ok: true })
    })

    socket.on(Events.MESSAGE_SEND, (payload, ack) => {
      const { channel, text } = payload ?? {}
      if (!isSubscribed(channel)) return fail(ack, 'Not subscribed to channel')

      const clean = typeof text === 'string' ? text.trim() : ''
      if (!clean) return fail(ack, 'Message is empty')
      if (clean.length > MAX_MESSAGE_LENGTH) return fail(ack, 'Message is too long')

      // The server is the source of truth: it assigns id, user and timestamp.
      const message = store.add(channel, {
        id: createId(),
        user: pickUser(),
        text: clean,
        createdAt: now(),
        likes: 0,
      })

      io.to(channel).emit(Events.MESSAGE_NEW, { channel, message })
      return reply(ack, { ok: true, message })
    })

    socket.on(Events.MESSAGE_LIKE, (payload, ack) => {
      const { channel, id } = payload ?? {}
      if (!isSubscribed(channel)) return fail(ack, 'Not subscribed to channel')

      const message = typeof id === 'string' ? store.like(channel, id) : null
      if (!message) return fail(ack, 'Message not found')

      const update = { id: message.id, likes: message.likes }
      io.to(channel).emit(Events.MESSAGE_UPDATED, { channel, message: update })
      return reply(ack, { ok: true, message: update })
    })

    socket.on(Events.CHAT_CLEAR, (payload, ack) => {
      const channel = payload?.channel
      if (!isSubscribed(channel)) return fail(ack, 'Not subscribed to channel')

      store.clear(channel)
      io.to(channel).emit(Events.CHAT_CLEARED, { channel })
      return reply(ack, { ok: true })
    })

    // Rooms are emptied by the time `disconnect` fires, so capture them first.
    let channels = []
    socket.on('disconnecting', () => {
      channels = [...socket.rooms].filter((room) => room !== socket.id)
    })
    socket.on('disconnect', () => {
      channels.forEach(publishPresence)
    })
  })
}
