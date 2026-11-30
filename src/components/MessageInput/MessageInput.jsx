import { useId, useLayoutEffect, useRef, useState } from 'react'
import { MAX_MESSAGE_LENGTH } from '../../constants/chat'
import { useClickOutside } from '../../hooks/useClickOutside'
import { insertAtCursor } from '../../utils/insertAtCursor'
import { EmojiPicker } from '../EmojiPicker'
import { SendIcon, SmileIcon } from '../icons'
import styles from './MessageInput.module.css'

const COUNTER_THRESHOLD = 0.8

export function MessageInput({ onSend, channel }) {
  const [value, setValue] = useState('')
  const [isEmojiOpen, setEmojiOpen] = useState(false)
  const textareaRef = useRef(null)
  const emojiAreaRef = useRef(null)
  const pendingCaret = useRef(null)

  const id = useId()
  const inputId = `${id}-input`
  const hintId = `${id}-hint`
  const emojiPickerId = `${id}-emoji`

  const canSend = value.trim().length > 0
  const showCounter = value.length >= MAX_MESSAGE_LENGTH * COUNTER_THRESHOLD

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

  const insertText = (text) => {
    const textarea = textareaRef.current
    const start = textarea?.selectionStart ?? value.length
    const end = textarea?.selectionEnd ?? value.length
    const next = insertAtCursor(value, text, start, end)
    if (next.value.length > MAX_MESSAGE_LENGTH) return

    pendingCaret.current = next.caret
    setValue(next.value)
  }

  const submit = () => {
    if (!canSend) return
    if (onSend(value)) {
      setValue('')
      setEmojiOpen(false)
    }
    textareaRef.current?.focus()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    submit()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor={inputId} className="visually-hidden">
          Message #{channel}
        </label>
        <textarea
          id={inputId}
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channel}`}
          maxLength={MAX_MESSAGE_LENGTH}
          rows={1}
          aria-describedby={hintId}
          autoFocus
        />

        <div className={styles.actions}>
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
            {isEmojiOpen && <EmojiPicker id={emojiPickerId} onSelect={insertText} />}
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
          <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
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
