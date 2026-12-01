import { useId, useLayoutEffect, useRef, useState } from 'react'
import { MAX_MESSAGE_LENGTH } from '../../constants/chat'
import { useClickOutside } from '../../hooks/useClickOutside'
import { insertAtCursor } from '../../utils/insertAtCursor'
import { filterUsers, getMentionQuery, mentionOptionId } from '../../utils/mentions'
import { EmojiPicker } from '../EmojiPicker'
import { AtIcon, SendIcon, SmileIcon } from '../icons'
import { MentionList } from '../MentionList'
import styles from './MessageInput.module.css'

const COUNTER_THRESHOLD = 0.8

export function MessageInput({ onSend, channel, offline = false }) {
  const [value, setValue] = useState('')
  const [isEmojiOpen, setEmojiOpen] = useState(false)
  const [mention, setMention] = useState(null) // { query, start } | null
  const [activeIndex, setActiveIndex] = useState(0)

  const textareaRef = useRef(null)
  const emojiAreaRef = useRef(null)
  const pendingCaret = useRef(null)
  // Start index of an "@" token the user dismissed with Escape. It stays closed
  // until that token ends — otherwise a late onSelect (e.g. after a paste) reopens it.
  const dismissedMentionStart = useRef(null)

  const id = useId()
  const inputId = `${id}-input`
  const hintId = `${id}-hint`
  const emojiPickerId = `${id}-emoji`
  const mentionListId = `${id}-mentions`

  // While offline the user can keep typing; only sending is paused.
  const canSend = value.trim().length > 0 && !offline
  const showCounter = value.length >= MAX_MESSAGE_LENGTH * COUNTER_THRESHOLD
  const mentionMatches = mention ? filterUsers(mention.query) : []
  const isMentionOpen = mentionMatches.length > 0
  const safeActiveIndex = Math.min(activeIndex, mentionMatches.length - 1)

  // Restore the caret after a programmatic insert (emoji, mention).
  useLayoutEffect(() => {
    if (pendingCaret.current === null || !textareaRef.current) return
    textareaRef.current.setSelectionRange(pendingCaret.current, pendingCaret.current)
    pendingCaret.current = null
  }, [value])

  useClickOutside(
    emojiAreaRef,
    (event) => {
      setEmojiOpen(false)
      if (event.type === 'keydown') textareaRef.current?.focus()
    },
    isEmojiOpen,
  )

  const syncMention = (text, caret) => {
    let next = getMentionQuery(text, caret)
    if (!next) dismissedMentionStart.current = null
    else if (next.start === dismissedMentionStart.current) next = null

    if (next?.query !== mention?.query) setActiveIndex(0)
    setMention(next)
  }

  const replaceRange = (text, start, end) => {
    const next = insertAtCursor(value, text, start, end)
    if (next.value.length > MAX_MESSAGE_LENGTH) return null

    pendingCaret.current = next.caret
    setValue(next.value)
    return next
  }

  const getSelection = () => ({
    start: textareaRef.current?.selectionStart ?? value.length,
    end: textareaRef.current?.selectionEnd ?? value.length,
  })

  const insertEmoji = (emoji) => {
    const { start, end } = getSelection()
    replaceRange(emoji, start, end)
  }

  const selectMention = (user) => {
    const { end } = getSelection()
    replaceRange(`@${user} `, mention.start, end)
    setMention(null)
    textareaRef.current?.focus()
  }

  const startMention = () => {
    const { start, end } = getSelection()
    const needsSpace = start > 0 && !/\s/.test(value[start - 1])
    const next = replaceRange(needsSpace ? ' @' : '@', start, end)
    if (next) syncMention(next.value, next.caret)
    textareaRef.current?.focus()
  }

  const submit = () => {
    if (!canSend) return
    if (onSend(value)) {
      setValue('')
      setEmojiOpen(false)
      setMention(null)
    }
    textareaRef.current?.focus()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    submit()
  }

  const handleChange = (event) => {
    setValue(event.target.value)
    syncMention(event.target.value, event.target.selectionStart)
  }

  const handleSelect = (event) => {
    syncMention(event.currentTarget.value, event.currentTarget.selectionStart)
  }

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return

    if (isMentionOpen) {
      const count = mentionMatches.length
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setActiveIndex((safeActiveIndex + 1) % count)
          return
        case 'ArrowUp':
          event.preventDefault()
          setActiveIndex((safeActiveIndex - 1 + count) % count)
          return
        case 'Enter':
        case 'Tab':
          event.preventDefault()
          selectMention(mentionMatches[safeActiveIndex])
          return
        case 'Escape':
          event.preventDefault()
          event.stopPropagation()
          dismissedMentionStart.current = mention.start
          setMention(null)
          return
        default:
          break
      }
    }

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      {isMentionOpen && (
        <MentionList
          id={mentionListId}
          users={mentionMatches}
          activeIndex={safeActiveIndex}
          onSelect={selectMention}
          onHover={setActiveIndex}
        />
      )}

      <div className={styles.field}>
        <label htmlFor={inputId} className="visually-hidden">
          Message #{channel}
        </label>
        <textarea
          id={inputId}
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={handleChange}
          onSelect={handleSelect}
          onKeyDown={handleKeyDown}
          onBlur={() => setMention(null)}
          placeholder={
            offline ? 'Offline — sending resumes when reconnected' : `Message #${channel}`
          }
          maxLength={MAX_MESSAGE_LENGTH}
          rows={1}
          aria-describedby={hintId}
          aria-autocomplete="list"
          aria-controls={isMentionOpen ? mentionListId : undefined}
          aria-activedescendant={
            isMentionOpen
              ? mentionOptionId(mentionListId, mentionMatches[safeActiveIndex])
              : undefined
          }
          autoFocus
        />

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            onMouseDown={(event) => event.preventDefault()}
            onClick={startMention}
            aria-label="Mention someone"
          >
            <AtIcon />
          </button>

          <div ref={emojiAreaRef} className={styles.emojiArea}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => setEmojiOpen((open) => !open)}
              aria-label="Add emoji"
              aria-haspopup="dialog"
              aria-expanded={isEmojiOpen}
              aria-controls={isEmojiOpen ? emojiPickerId : undefined}
            >
              <SmileIcon />
            </button>
            {isEmojiOpen && <EmojiPicker id={emojiPickerId} onSelect={insertEmoji} />}
          </div>

          <button
            type="submit"
            className={styles.send}
            disabled={!canSend}
            aria-label="Send message"
          >
            <SendIcon width={18} height={18} />
          </button>
        </div>
      </div>

      <div className={styles.meta}>
        <p id={hintId} className={styles.hint}>
          <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line ·{' '}
          <kbd>@</kbd> to mention
        </p>
        {showCounter && (
          <span className={styles.counter} aria-live="polite">
            {value.length}/{MAX_MESSAGE_LENGTH}
          </span>
        )}
      </div>
    </form>
  )
}
