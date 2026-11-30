import { insertAtCursor } from './insertAtCursor'

describe('insertAtCursor', () => {
  it('appends when no position is given', () => {
    expect(insertAtCursor('hi', '!')).toEqual({ value: 'hi!', caret: 3 })
  })

  it('inserts at the caret', () => {
    expect(insertAtCursor('hello world', '😀 ', 6)).toEqual({
      value: 'hello 😀 world',
      caret: 9,
    })
  })

  it('replaces a selection', () => {
    expect(insertAtCursor('hello world', 'there', 6, 11)).toEqual({
      value: 'hello there',
      caret: 11,
    })
  })
})
