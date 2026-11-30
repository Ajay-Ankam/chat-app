/**
 * Replaces the text between `start` and `end` with `insert`.
 * Returns the new value and where the caret should land.
 */
export function insertAtCursor(value, insert, start = value.length, end = start) {
  return {
    value: value.slice(0, start) + insert + value.slice(end),
    caret: start + insert.length,
  }
}
