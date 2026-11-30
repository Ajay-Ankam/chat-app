import { useMemo } from 'react'
import { parseMentions } from '../../utils/mentions'
import styles from './MessageText.module.css'

export function MessageText({ text }) {
  const segments = useMemo(() => parseMentions(text), [text])

  return segments.map((segment, index) =>
    segment.type === 'mention' ? (
      <span key={index} className={styles.mention} data-mention={segment.value}>
        @{segment.value}
      </span>
    ) : (
      segment.value
    ),
  )
}
