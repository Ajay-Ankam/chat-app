import { USERS } from '../constants/users'

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Returns the mention being typed right before the caret, e.g. "hey @ca|" → { query: 'ca', start: 4 }.
 * The "@" must start a word, so emails like "a@b.com" don't trigger it.
 */
export function getMentionQuery(value, caret = value.length) {
  const match = /(^|\s)@(\w*)$/.exec(value.slice(0, caret))
  if (!match) return null
  return { query: match[2], start: match.index + match[1].length }
}

export function filterUsers(query, users = USERS) {
  const needle = query.toLowerCase()
  return users.filter((user) => user.toLowerCase().startsWith(needle))
}

/**
 * Splits text into plain and mention segments. Only known users are treated as mentions.
 */
export function parseMentions(text, users = USERS) {
  if (users.length === 0) return [{ type: 'text', value: text }]

  const pattern = new RegExp(`(^|\\s)@(${users.map(escapeRegExp).join('|')})\\b`, 'g')
  const segments = []
  let lastIndex = 0

  for (const match of text.matchAll(pattern)) {
    const mentionStart = match.index + match[1].length
    if (mentionStart > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, mentionStart) })
    }
    segments.push({ type: 'mention', value: match[2] })
    lastIndex = mentionStart + match[2].length + 1
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) })
  }
  return segments
}

/** DOM id for a suggestion option, used for aria-activedescendant. */
export const mentionOptionId = (listId, user) => `${listId}-${user}`
