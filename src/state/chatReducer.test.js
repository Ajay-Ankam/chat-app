import { ActionTypes, chatReducer, createMessage, initialChatState } from './chatReducer'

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

  it('returns the same state for unknown actions', () => {
    const start = { messages: [] }
    expect(chatReducer(start, { type: 'unknown' })).toBe(start)
  })
})
