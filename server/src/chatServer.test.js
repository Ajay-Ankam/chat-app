import { io as connect } from 'socket.io-client'
import { Events, MAX_MESSAGE_LENGTH, USERS } from '../../shared/protocol.js'
import { createChatServer } from './createChatServer.js'

let server
let baseUrl
const clients = []

const once = (socket, event) => new Promise((resolve) => socket.once(event, resolve))

/** Connects a client and subscribes it to a channel, resolving with its history. */
async function joinChannel(channel = 'general') {
  const socket = connect(baseUrl, { transports: ['websocket'], forceNew: true })
  clients.push(socket)
  await once(socket, 'connect')

  const history = once(socket, Events.CHAT_HISTORY)
  const ack = await socket.emitWithAck(Events.CHANNEL_SUBSCRIBE, { channel })
  expect(ack).toEqual({ ok: true })
  return { socket, history: await history }
}

beforeEach(async () => {
  server = createChatServer({ pickUser: () => 'Carol' })
  await new Promise((resolve) => server.httpServer.listen(0, resolve))
  baseUrl = `http://localhost:${server.httpServer.address().port}`
})

afterEach(async () => {
  clients.splice(0).forEach((socket) => socket.disconnect())
  await new Promise((resolve) => server.io.close(resolve))
})

describe('chat server', () => {
  it('exposes a health check', async () => {
    const response = await fetch(`${baseUrl}/health`)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ status: 'ok' })
  })

  it('sends channel history to new subscribers', async () => {
    const alice = await joinChannel()
    expect(alice.history).toEqual({ channel: 'general', messages: [] })

    await alice.socket.emitWithAck(Events.MESSAGE_SEND, {
      channel: 'general',
      text: 'hi',
    })

    const late = await joinChannel()
    expect(late.history.messages).toEqual([expect.objectContaining({ text: 'hi' })])
  })

  it('publishes new messages to every subscriber of the channel only', async () => {
    const sender = await joinChannel('general')
    const listener = await joinChannel('general')
    const outsider = await joinChannel('random')

    const outsiderSpy = vi.fn()
    outsider.socket.on(Events.MESSAGE_NEW, outsiderSpy)
    const received = once(listener.socket, Events.MESSAGE_NEW)

    const ack = await sender.socket.emitWithAck(Events.MESSAGE_SEND, {
      channel: 'general',
      text: '  Hello team  ',
    })

    expect(ack.ok).toBe(true)
    expect(ack.message).toMatchObject({ user: 'Carol', text: 'Hello team', likes: 0 })
    expect(await received).toEqual({ channel: 'general', message: ack.message })
    expect(outsiderSpy).not.toHaveBeenCalled()
  })

  it('assigns a user from the shared user list by default', async () => {
    await new Promise((resolve) => server.io.close(resolve))
    server = createChatServer()
    await new Promise((resolve) => server.httpServer.listen(0, resolve))
    baseUrl = `http://localhost:${server.httpServer.address().port}`

    const { socket } = await joinChannel()
    const { message } = await socket.emitWithAck(Events.MESSAGE_SEND, {
      channel: 'general',
      text: 'who am i',
    })
    expect(USERS).toContain(message.user)
  })

  it('rejects invalid messages', async () => {
    const { socket } = await joinChannel()
    const send = (payload) => socket.emitWithAck(Events.MESSAGE_SEND, payload)

    await expect(send({ channel: 'general', text: '   ' })).resolves.toEqual({
      ok: false,
      error: 'Message is empty',
    })
    await expect(
      send({ channel: 'general', text: 'x'.repeat(MAX_MESSAGE_LENGTH + 1) }),
    ).resolves.toMatchObject({ ok: false, error: 'Message is too long' })
    await expect(send({ channel: 'general', text: 42 })).resolves.toMatchObject({
      ok: false,
    })
    await expect(send({ channel: 'other', text: 'hi' })).resolves.toEqual({
      ok: false,
      error: 'Not subscribed to channel',
    })
  })

  it('rejects invalid channel names', async () => {
    const socket = connect(baseUrl, { transports: ['websocket'], forceNew: true })
    clients.push(socket)
    await expect(
      socket.emitWithAck(Events.CHANNEL_SUBSCRIBE, { channel: '../Bad Channel' }),
    ).resolves.toEqual({ ok: false, error: 'Invalid channel' })
  })

  it('publishes like counts to all subscribers', async () => {
    const a = await joinChannel()
    const b = await joinChannel()
    const { message } = await a.socket.emitWithAck(Events.MESSAGE_SEND, {
      channel: 'general',
      text: 'like me',
    })

    const update = once(b.socket, Events.MESSAGE_UPDATED)
    await a.socket.emitWithAck(Events.MESSAGE_LIKE, {
      channel: 'general',
      id: message.id,
    })
    expect(await update).toEqual({
      channel: 'general',
      message: { id: message.id, likes: 1 },
    })

    await expect(
      a.socket.emitWithAck(Events.MESSAGE_LIKE, { channel: 'general', id: 'nope' }),
    ).resolves.toEqual({ ok: false, error: 'Message not found' })
  })

  it('publishes channel clears', async () => {
    const a = await joinChannel()
    const b = await joinChannel()
    await a.socket.emitWithAck(Events.MESSAGE_SEND, { channel: 'general', text: 'bye' })

    const cleared = once(b.socket, Events.CHAT_CLEARED)
    await a.socket.emitWithAck(Events.CHAT_CLEAR, { channel: 'general' })
    expect(await cleared).toEqual({ channel: 'general' })
    expect(server.store.list('general')).toEqual([])
  })

  it('publishes presence as subscribers join and leave', async () => {
    const a = await joinChannel()
    const joined = once(a.socket, Events.PRESENCE)
    const b = await joinChannel()
    expect(await joined).toEqual({ channel: 'general', online: 2 })

    const left = once(a.socket, Events.PRESENCE)
    b.socket.disconnect()
    expect(await left).toEqual({ channel: 'general', online: 1 })
  })
})
