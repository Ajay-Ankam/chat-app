import { memo } from 'react'
import { formatFullDate, formatTime } from '../../utils/formatTime'
import { Avatar } from '../Avatar'
import { LikeButton } from '../LikeButton'
import { MessageText } from '../MessageText'
import styles from './MessageItem.module.css'

function MessageItemComponent({ message, grouped = false, onLike }) {
  const { id, user, text, createdAt, likes } = message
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
          <MessageText text={text} />
        </p>
      </div>

      <div className={styles.actions}>
        <LikeButton
          count={likes}
          onLike={() => onLike(id)}
          label={`Like message from ${user}`}
        />
      </div>
    </li>
  )
}

export const MessageItem = memo(MessageItemComponent)
