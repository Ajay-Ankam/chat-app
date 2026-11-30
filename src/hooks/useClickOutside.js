import { useEffect, useRef } from 'react'

/**
 * Calls `onOutside` when a pointer press or Escape happens outside `ref`.
 * Only listens while `active` is true.
 */
export function useClickOutside(ref, onOutside, active = true) {
  const handlerRef = useRef(onOutside)

  useEffect(() => {
    handlerRef.current = onOutside
  })

  useEffect(() => {
    if (!active) return undefined

    const handlePointer = (event) => {
      if (ref.current && !ref.current.contains(event.target)) handlerRef.current(event)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') handlerRef.current(event)
    }

    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [ref, active])
}
