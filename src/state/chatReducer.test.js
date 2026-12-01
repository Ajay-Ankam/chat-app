import {
  ActionTypes,
  chatReducer,
  createMessage,
  initialChatState,
  sanitizeChatState,
} from './chatReducer'

const msg = (overrides = {}) =>
  createMessage({ text: 'hi', user: 'Alan', createdAt: 1, id: 'a', ...overrides })

describe('chatReducer', () => {
  it('appends a sent message', () => {
    const state = chatReducer(initialChatState, {
      type: ActionTypes.MESSAGE_SENT,
      payload: msg(),
    })
    expect(state.messages).toEqual([
      { id: 'a', user: 'Alan', text: 'hi', createdAt: 1, likes: 0 },
    ])
  })

  it('ignores duplicate and malformed sent messages', () => {
    const once = chatReducer(initialChatState, {
      type: ActionTypes.MESSAGE_SENT,
      payload: msg(),
    })
    const twice = chatReducer(once, { type: ActionTypes.MESSAGE_SENT, payload: msg() })
    expect(twice).toBe(once)

    const bad = chatReducer(once, {
      type: ActionTypes.MESSAGE_SENT,
      payload: { id: 'x' },
    })
    expect(bad).toBe(once)
  })

  it('applies server-authoritative like counts', () => {
    const start = { messages: [msg(), msg({ id: 'b' })] }
    const state = chatReducer(start, {
      type: ActionTypes.MESSAGE_UPDATED,
      payload: { id: 'b', likes: 7 },
    })
    expect(state.messages.map((m) => m.likes)).toEqual([0, 7])

    const invalid = chatReducer(start, {
      type: ActionTypes.MESSAGE_UPDATED,
      payload: { id: 'b', likes: -1 },
    })
    expect(invalid).toBe(start)
  })

  it('increments likes only on the targeted message', () => {
    const start = { messages: [msg(), msg({ id: 'b' })] }
    let state = chatReducer(start, {
      type: ActionTypes.MESSAGE_LIKED,
      payload: { id: 'b' },
    })
    state = chatReducer(state, { type: ActionTypes.MESSAGE_LIKED, payload: { id: 'b' } })

    expect(state.messages[0].likes).toBe(0)
    expect(state.messages[1].likes).toBe(2)
  })

  it('does not mutate previous state', () => {
    const start = { messages: [msg()] }
    chatReducer(start, { type: ActionTypes.MESSAGE_LIKED, payload: { id: 'a' } })
    expect(start.messages[0].likes).toBe(0)
  })

  it('clears all messages', () => {
    const state = chatReducer({ messages: [msg()] }, { type: ActionTypes.CHAT_CLEARED })
    expect(state.messages).toEqual([])
  })

  it('hydrates only valid messages from untrusted data', () => {
    const state = chatReducer(initialChatState, {
      type: ActionTypes.STATE_HYDRATED,
      payload: { messages: [msg(), { id: 1 }, null, { ...msg({ id: 'c' }), likes: -1 }] },
    })
    expect(state.messages.map((m) => m.id)).toEqual(['a'])
  })

  it('falls back to empty state for malformed data', () => {
    expect(sanitizeChatState('garbage')).toBe(initialChatState)
    expect(sanitizeChatState({ messages: 'nope' })).toBe(initialChatState)
  })

  it('returns the same state for unknown actions', () => {
    const start = { messages: [] }
    expect(chatReducer(start, { type: 'unknown' })).toBe(start)
  })
})
