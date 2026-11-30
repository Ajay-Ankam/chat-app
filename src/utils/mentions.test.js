import { filterUsers, getMentionQuery, parseMentions } from './mentions'

describe('getMentionQuery', () => {
  it('detects a mention being typed', () => {
    expect(getMentionQuery('hey @ca')).toEqual({ query: 'ca', start: 4 })
    expect(getMentionQuery('@')).toEqual({ query: '', start: 0 })
  })

  it('uses the caret position, not the end of the text', () => {
    expect(getMentionQuery('@al and more', 3)).toEqual({ query: 'al', start: 0 })
  })

  it('ignores emails and finished mentions', () => {
    expect(getMentionQuery('mail a@b')).toBeNull()
    expect(getMentionQuery('@Alan ')).toBeNull()
    expect(getMentionQuery('plain text')).toBeNull()
  })
})

describe('filterUsers', () => {
  it('matches by case-insensitive prefix', () => {
    expect(filterUsers('')).toHaveLength(5)
    expect(filterUsers('CA')).toEqual(['Carol'])
    expect(filterUsers('zz')).toEqual([])
  })
})

describe('parseMentions', () => {
  it('splits known mentions from text', () => {
    expect(parseMentions('hi @Alan and @Bob!')).toEqual([
      { type: 'text', value: 'hi ' },
      { type: 'mention', value: 'Alan' },
      { type: 'text', value: ' and ' },
      { type: 'mention', value: 'Bob' },
      { type: 'text', value: '!' },
    ])
  })

  it('leaves unknown names and partial words alone', () => {
    expect(parseMentions('@Zed @Alanna x@Bob')).toEqual([
      { type: 'text', value: '@Zed @Alanna x@Bob' },
    ])
  })
})
