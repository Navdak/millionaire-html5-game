import { useState, useEffect, useRef, useCallback } from 'react'

export function useTimer(initialSeconds: number, onExpire: () => void, active: boolean) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  const reset = useCallback(() => setTimeLeft(initialSeconds), [initialSeconds])

  useEffect(() => {
    setTimeLeft(initialSeconds)
  }, [initialSeconds])

  useEffect(() => {
    if (!active) return
    if (timeLeft <= 0) {
      onExpireRef.current()
      return
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [active, timeLeft])

  const progress = timeLeft / initialSeconds

  return { timeLeft, progress, reset }
}
