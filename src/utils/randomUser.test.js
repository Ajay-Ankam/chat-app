import { USERS } from '../constants/users'
import { pickRandomUser } from './randomUser'

describe('pickRandomUser', () => {
  it('maps the random value onto the user list', () => {
    expect(pickRandomUser(USERS, () => 0)).toBe('Alan')
    expect(pickRandomUser(USERS, () => 0.99)).toBe('Elin')
  })

  it('always returns a known user', () => {
    for (let i = 0; i < 50; i++) expect(USERS).toContain(pickRandomUser())
  })

  it('throws on an empty list', () => {
    expect(() => pickRandomUser([])).toThrow('user list is empty')
  })
})
