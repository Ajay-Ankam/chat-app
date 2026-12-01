import { createMessageStore } from './messageStore.js'

const msg = (id) => ({ id, user: 'Alan', text: id, createdAt: 1, likes: 0 })

describe('messageStore', () => {
  it('keeps messages per channel', () => {
    const store = createMessageStore()
    store.add('a', msg('1'))
    store.add('b', msg('2'))
    expect(store.list('a').map((m) => m.id)).toEqual(['1'])
    expect(store.list('missing')).toEqual([])
  })

  it('caps history at the limit, dropping the oldest', () => {
    const store = createMessageStore({ limit: 2 })
    ;['1', '2', '3'].forEach((id) => store.add('a', msg(id)))
    expect(store.list('a').map((m) => m.id)).toEqual(['2', '3'])
  })

  it('likes and clears', () => {
    const store = createMessageStore()
    store.add('a', msg('1'))
    expect(store.like('a', '1').likes).toBe(1)
    expect(store.like('a', 'x')).toBeNull()
    store.clear('a')
    expect(store.list('a')).toEqual([])
  })
})
