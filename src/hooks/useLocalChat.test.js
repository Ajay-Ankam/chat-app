import { act, renderHook } from '@testing-library/react'
import { STORAGE_KEY } from '../constants/chat'
import { USERS } from '../constants/users'
import { useLocalChat as useChat } from './useLocalChat'

describe('useLocalChat', () => {
  it('persists messages and restores them on the next mount', () => {
    const first = renderHook(() => useChat())
    act(() => {
      first.result.current.sendMessage('saved')
    })
    first.unmount()

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).messages).toHaveLength(1)

    const second = renderHook(() => useChat())
    expect(second.result.current.messages[0].text).toBe('saved')
  })

  it('starts empty when stored data is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{broken')
    const { result } = renderHook(() => useChat())
    expect(result.current.messages).toEqual([])
  })

  it('syncs when another tab updates storage', () => {
    const { result } = renderHook(() => useChat())
    const message = { id: 'x', user: 'Bob', text: 'from tab 2', createdAt: 1, likes: 3 }

    act(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: [message] }))
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    })
    expect(result.current.messages).toEqual([message])
  })

  it('clears the chat', () => {
    const { result } = renderHook(() => useChat())
    act(() => {
      result.current.sendMessage('bye')
    })
    act(() => {
      result.current.clearChat()
    })
    expect(result.current.messages).toEqual([])
  })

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
