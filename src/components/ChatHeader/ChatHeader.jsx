import { USERS } from '../../constants/users'
import { ConnectionStatus } from '../../hooks/useSocketChat'
import { Avatar } from '../Avatar'
import { TrashIcon } from '../icons'
import styles from './ChatHeader.module.css'

const LOCAL = { mode: 'local' }

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function StatusLine({ connection, messageCount }) {
  const messages = plural(messageCount, 'message')

  if (connection.mode !== 'realtime') {
    return `${plural(USERS.length, 'member')} · ${messages}`
  }

  const { status, online } = connection
  const tone = {
    [ConnectionStatus.CONNECTED]: styles.live,
    [ConnectionStatus.CONNECTING]: styles.pending,
    [ConnectionStatus.DISCONNECTED]: styles.offline,
  }[status]

  const label = {
    [ConnectionStatus.CONNECTED]: `Live · ${online} online · ${messages}`,
    [ConnectionStatus.CONNECTING]: 'Connecting…',
    [ConnectionStatus.DISCONNECTED]: 'Offline · reconnecting…',
  }[status]

  return (
    <span className={styles.status}>
      <span className={`${styles.dot} ${tone}`} aria-hidden="true" />
      {label}
    </span>
  )
}

export function ChatHeader({ channel, messageCount = 0, connection = LOCAL, onClear }) {
  const isRealtime = connection.mode === 'realtime'

  const handleClear = () => {
    const scope = isRealtime ? `for everyone in #${channel}` : 'in this chat'
    if (window.confirm(`Clear all messages ${scope}? This cannot be undone.`)) {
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
          <p className={styles.subtitle} role="status">
            <StatusLine connection={connection} messageCount={messageCount} />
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
