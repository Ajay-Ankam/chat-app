import { DEFAULT_USER_COLOR, USER_COLORS } from '../../constants/users'
import styles from './Avatar.module.css'

export function Avatar({ name, size = 'md', className = '' }) {
  const color = USER_COLORS[name] ?? DEFAULT_USER_COLOR

  return (
    <span
      className={`${styles.avatar} ${styles[size]} ${className}`}
      style={{ '--avatar-color': color }}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
