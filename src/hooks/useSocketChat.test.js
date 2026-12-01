import { act, renderHook } from '@testing-library/react'
import { Events } from '../../shared/protocol.js'
import { createChatSocket } from '../services/chatSocket'
import { FakeSocket } from '../test/fakeSocket'
import { ConnectionStatus, useSocketChat } from './useSocketChat'

vi.mock('../services/chatSocket', () => ({ createChatSocket: vi.fn() }))

const message = (id, overrides = {}) => ({
  id,
  user: 'Bob',
  text: `message ${id}`,
  createdAt: 1,
  likes: 0,
  ...overrides,
})

let socket

const setup = () => {
  socket = new FakeSocket()
  createChatSocket.mockReturnValue(socket)
  return renderHook(() => useSocketChat({ url: 'http://test', channel: 'general' }))
}

afterEach(() => vi.clearAllMocks())

describe('useSocketChat', () => {
  it('connects and subscribes to the channel', () => {
    const { result } = setup()
    expect(createChatSocket).toHaveBeenCalledWith('http://test')
    expect(socket.emitsOf(Events.CHANNEL_SUBSCRIBE)).toEqual([{ channel: 'general' }])
    expect(result.current.connection).toMatchObject({
      mode: 'realtime',
      status: ConnectionStatus.CONNECTED,
    })
  })

  it('loads history and applies published messages', () => {
    const { result } = setup()
    socket.serverEmit(Events.CHAT_HISTORY, {
      channel: 'general',
      messages: [message('1')],
    })
    socket.serverEmit(Events.MESSAGE_NEW, { channel: 'general', message: message('2') })
    socket.serverEmit(Events.MESSAGE_NEW, { channel: 'general', message: message('2') })

    expect(result.current.messages.map((m) => m.id)).toEqual(['1', '2'])
  })

  it('ignores events for other channels', () => {
    const { result } = setup()
    socket.serverEmit(Events.MESSAGE_NEW, { channel: 'random', message: message('x') })
    expect(result.current.messages).toEqual([])
  })

  it('publishes sends to the server instead of adding locally', () => {
    const { result } = setup()
    let sent
    act(() => {
      sent = result.current.sendMessage('  hello  ')
    })

    expect(sent).toBe(true)
    expect(socket.emitsOf(Events.MESSAGE_SEND)).toEqual([
      { channel: 'general', text: 'hello' },
    ])
    expect(result.current.messages).toEqual([])
  })

  it('applies like counts published by the server', () => {
    const { result } = setup()
    socket.serverEmit(Events.CHAT_HISTORY, {
      channel: 'general',
      messages: [message('1')],
    })

    act(() => result.current.likeMessage('1'))
    expect(socket.emitsOf(Events.MESSAGE_LIKE)).toEqual([{ channel: 'general', id: '1' }])

    socket.serverEmit(Events.MESSAGE_UPDATED, {
      channel: 'general',
      message: { id: '1', likes: 4 },
    })
    expect(result.current.messages[0].likes).toBe(4)
  })

  it('clears when the server publishes a clear', () => {
    const { result } = setup()
    socket.serverEmit(Events.CHAT_HISTORY, {
      channel: 'general',
      messages: [message('1')],
    })

    act(() => result.current.clearChat())
    expect(socket.emitsOf(Events.CHAT_CLEAR)).toEqual([{ channel: 'general' }])

    socket.serverEmit(Events.CHAT_CLEARED, { channel: 'general' })
    expect(result.current.messages).toEqual([])
  })

  it('tracks presence', () => {
    const { result } = setup()
    socket.serverEmit(Events.PRESENCE, { channel: 'general', online: 3 })
    expect(result.current.connection.online).toBe(3)
  })

  it('refuses to send while disconnected and resubscribes on reconnect', () => {
    const { result } = setup()
    socket.drop()
    expect(result.current.connection.status).toBe(ConnectionStatus.DISCONNECTED)

    let sent
    act(() => {
      sent = result.current.sendMessage('lost?')
    })
    expect(sent).toBe(false)
    expect(socket.emitsOf(Events.MESSAGE_SEND)).toEqual([])

    act(() => socket.connect())
    expect(result.current.connection.status).toBe(ConnectionStatus.CONNECTED)
    expect(socket.emitsOf(Events.CHANNEL_SUBSCRIBE)).toHaveLength(2)
  })

  it('surfaces server rejections as an error', () => {
    const { result } = setup()
    socket.ackResponse = { ok: false, error: 'Message is too long' }
    act(() => {
      result.current.sendMessage('x')
    })
    expect(result.current.connection.error).toBe('Message is too long')
  })

  it('disconnects on unmount', () => {
    const { unmount } = setup()
    unmount()
    expect(socket.connected).toBe(false)
  })
})
