import { USERS } from '../../constants/users'
import { Avatar } from '../Avatar'
import styles from './ChatHeader.module.css'

export function ChatHeader({ channel }) {
  return (
    <header className={styles.header}>
      <div className={styles.channel}>
        <span className={styles.hash} aria-hidden="true">
          #
        </span>
        <div>
          <h1 className={styles.title}>{channel}</h1>
          <p className={styles.subtitle}>{USERS.length} members</p>
        </div>
      </div>

      <ul className={styles.members} aria-label="Channel members">
        {USERS.map((user) => (
          <li key={user} title={user}>
            <Avatar name={user} size="sm" className={styles.memberAvatar} />
            <span className="visually-hidden">{user}</span>
          </li>
        ))}
      </ul>
    </header>
  )
}
