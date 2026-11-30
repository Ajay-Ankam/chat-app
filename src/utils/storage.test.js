import { readJSON, writeJSON } from './storage'

describe('storage', () => {
  it('round-trips JSON values', () => {
    expect(writeJSON('k', { a: 1 })).toBe(true)
    expect(readJSON('k', null)).toEqual({ a: 1 })
  })

  it('returns the fallback for missing keys', () => {
    expect(readJSON('missing', 'fallback')).toBe('fallback')
  })

  it('returns the fallback for corrupt JSON', () => {
    localStorage.setItem('k', '{not json')
    expect(readJSON('k', 'fallback')).toBe('fallback')
  })

  it('does not throw when storage is unavailable', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    expect(writeJSON('k', 1)).toBe(false)
    spy.mockRestore()
  })
})
