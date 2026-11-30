import { USERS } from '../constants/users'

/**
 * Picks a random user. `random` is injectable so tests stay deterministic.
 */
export function pickRandomUser(users = USERS, random = Math.random) {
  if (users.length === 0) throw new Error('pickRandomUser: user list is empty')
  return users[Math.floor(random() * users.length)]
}
