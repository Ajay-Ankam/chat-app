import { useId, useRef, useState } from 'react'
import { MAX_MESSAGE_LENGTH } from '../../constants/chat'
import { SendIcon } from '../icons'
import styles from './MessageInput.module.css'

const COUNTER_THRESHOLD = 0.8

export function MessageInput({ onSend, channel }) {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)
  const id = useId()
  const inputId = `${id}-input`
  const hintId = `${id}-hint`

  const canSend = value.trim().length > 0
  const showCounter = value.length >= MAX_MESSAGE_LENGTH * COUNTER_THRESHOLD

  const submit = () => {
    if (!canSend) return
    if (onSend(value)) setValue('')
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
