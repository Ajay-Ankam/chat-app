import { useAutoScroll } from '../../hooks/useAutoScroll'
import { MessageItem } from '../MessageItem'
import styles from './MessageList.module.css'

const GROUP_WINDOW_MS = 5 * 60 * 1000

const isGroupedWith = (message, previous) =>
  Boolean(previous) &&
  previous.user === message.user &&
  message.createdAt - previous.createdAt < GROUP_WINDOW_MS

export function MessageList({ messages, onLike }) {
  const endRef = useAutoScroll(messages.length)

  if (messages.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">
          💬
        </span>
        <p className={styles.emptyTitle}>No messages yet</p>
        <p className={styles.emptyText}>Start the conversation — say hi to the team.</p>
      </div>
    )
  }

  return (
    <div className={styles.scroller}>
      <ol className={styles.list} role="log" aria-label="Messages" aria-live="polite">
        {messages.map((message, index) => (
          <MessageItem
            key={message.id}
            message={message}
            grouped={isGroupedWith(message, messages[index - 1])}
            onLike={onLike}
          />
        ))}
      </ol>
      <div ref={endRef} />
    </div>
  )
}
