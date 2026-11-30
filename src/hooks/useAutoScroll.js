import { useEffect, useRef } from 'react'

/**
 * Scrolls the returned ref into view whenever `count` changes.
 * The first scroll is instant (e.g. restored history); later ones are smooth.
 */
export function useAutoScroll(count) {
  const endRef = useRef(null)
  const hasScrolled = useRef(false)

  useEffect(() => {
    endRef.current?.scrollIntoView({
      block: 'end',
      behavior: hasScrolled.current ? 'smooth' : 'auto',
    })
    hasScrolled.current = true
  }, [count])

  return endRef
}
