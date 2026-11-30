import { memo } from 'react'
import { formatFullDate, formatTime } from '../../utils/formatTime'
import { Avatar } from '../Avatar'
import styles from './MessageItem.module.css'

function MessageItemComponent({ message, grouped = false }) {
  const { user, text, createdAt } = message
  const time = formatTime(createdAt)
  const isoDate = new Date(createdAt).toISOString()

  return (
    <li className={`${styles.message} ${grouped ? styles.grouped : ''}`}>
      <div className={styles.gutter}>
        {grouped ? (
          <time
            className={styles.hoverTime}
            dateTime={isoDate}
            title={formatFullDate(createdAt)}
          >
            {time}
          </time>
        ) : (
          <Avatar name={user} />
        )}
      </div>

      <div className={styles.body}>
        {!grouped && (
          <div className={styles.meta}>
            <span className={styles.author}>{user}</span>
            <time
              className={styles.time}
              dateTime={isoDate}
              title={formatFullDate(createdAt)}
            >
              {time}
            </time>
          </div>
        )}
        <p className={styles.text}>
          {grouped && <span className="visually-hidden">{user}: </span>}
          {text}
        </p>
      </div>
    </li>
  )
}

export const MessageItem = memo(MessageItemComponent)
