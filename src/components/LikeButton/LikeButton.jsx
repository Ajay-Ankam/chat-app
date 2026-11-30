import { HeartIcon } from '../icons'
import styles from './LikeButton.module.css'

export function LikeButton({ count, onLike, label = 'Like' }) {
  const liked = count > 0
  const countLabel = `${count} ${count === 1 ? 'like' : 'likes'}`

  return (
    <button
      type="button"
      className={`${styles.button} ${liked ? styles.liked : ''}`}
      onClick={onLike}
      aria-label={`${label}, ${countLabel}`}
    >
      {/* Re-keying on count replays the pop animation on every click */}
      <span key={count} className={liked ? styles.pop : undefined}>
        <HeartIcon filled={liked} width={16} height={16} />
      </span>
      <span className={styles.count} aria-hidden="true">
        {count}
      </span>
    </button>
  )
}
