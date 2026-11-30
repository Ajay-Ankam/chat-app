import { mentionOptionId } from '../../utils/mentions'
import { Avatar } from '../Avatar'
import styles from './MentionList.module.css'

export function MentionList({ id, users, activeIndex, onSelect, onHover }) {
  return (
    <div className={styles.popover}>
      <p className={styles.heading} aria-hidden="true">
        Members
      </p>
      <ul id={id} role="listbox" aria-label="Mention a member" className={styles.list}>
        {users.map((user, index) => (
          <li
            key={user}
            id={mentionOptionId(id, user)}
            role="option"
            aria-selected={index === activeIndex}
            className={styles.option}
            // mousedown + preventDefault keeps focus in the textarea
            onMouseDown={(event) => {
              event.preventDefault()
              onSelect(user)
            }}
            onMouseEnter={() => onHover(index)}
          >
            <Avatar name={user} size="sm" />
            <span className={styles.name}>{user}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
