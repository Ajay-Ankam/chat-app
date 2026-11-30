import { lazy, Suspense } from 'react'
import styles from './EmojiPicker.module.css'

// Loaded on first open only, keeping the initial bundle small.
const Picker = lazy(() => import('emoji-picker-react'))

export function EmojiPicker({ id, onSelect }) {
  return (
    <div id={id} className={styles.popover} role="dialog" aria-label="Emoji picker">
      <Suspense fallback={<div className={styles.loading}>Loading emojis…</div>}>
        <Picker
          onEmojiClick={(emojiData) => onSelect(emojiData.emoji)}
          emojiStyle="native"
          lazyLoadEmojis
          autoFocusSearch
          previewConfig={{ showPreview: false }}
          searchPlaceholder="Search emoji"
          width={340}
          height={380}
        />
      </Suspense>
    </div>
  )
}
