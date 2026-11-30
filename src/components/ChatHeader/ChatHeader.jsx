import { USERS } from '../../constants/users'
import { Avatar } from '../Avatar'
import { TrashIcon } from '../icons'
import styles from './ChatHeader.module.css'

export function ChatHeader({ channel, messageCount = 0, onClear }) {
  const handleClear = () => {
    if (window.confirm('Clear all messages in this chat? This cannot be undone.')) {
      onClear()
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.channel}>
        <span className={styles.hash} aria-hidden="true">
          #
        </span>
        <div>
          <h1 className={styles.title}>{channel}</h1>
          <p className={styles.subtitle}>
            {USERS.length} members · {messageCount}{' '}
            {messageCount === 1 ? 'message' : 'messages'}
          </p>
        </div>
      </div>

      <div className={styles.end}>
        <ul className={styles.members} aria-label="Channel members">
          {USERS.map((user) => (
            <li key={user} title={user}>
              <Avatar name={user} size="sm" className={styles.memberAvatar} />
              <span className="visually-hidden">{user}</span>
            </li>
          ))}
        </ul>

        {onClear && (
          <button
            type="button"
            className={styles.clear}
            onClick={handleClear}
            disabled={messageCount === 0}
            aria-label="Clear chat"
            title="Clear chat"
          >
            <TrashIcon width={18} height={18} />
          </button>
        )}
      </div>
    </header>
  )
}
