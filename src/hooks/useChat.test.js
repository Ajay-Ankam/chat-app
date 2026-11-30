import { act, renderHook } from '@testing-library/react'
import { USERS } from '../constants/users'
import { useChat } from './useChat'

describe('useChat', () => {
  it('sends trimmed messages from a random known user', () => {
    const { result } = renderHook(() => useChat())
    act(() => {
      result.current.sendMessage('  hello  ')
    })

    const [message] = result.current.messages
    expect(message.text).toBe('hello')
    expect(USERS).toContain(message.user)
    expect(message.likes).toBe(0)
  })

  it('ignores blank messages', () => {
    const { result } = renderHook(() => useChat())
    let sent
    act(() => {
      sent = result.current.sendMessage('   ')
    })
    expect(sent).toBe(false)
    expect(result.current.messages).toHaveLength(0)
  })

  it('likes a message', () => {
    const { result } = renderHook(() => useChat())
    act(() => {
      result.current.sendMessage('hi')
    })
    const { id } = result.current.messages[0]
    act(() => {
      result.current.likeMessage(id)
      result.current.likeMessage(id)
    })
    expect(result.current.messages[0].likes).toBe(2)
  })
})
