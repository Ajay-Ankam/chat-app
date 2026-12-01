import styles from './ConnectionAlert.module.css'

/** Inline error strip for failed realtime requests. */
export function ConnectionAlert({ message }) {
  if (!message) return null
  return (
    <p className={styles.alert} role="alert">
      {message}
    </p>
  )
}
