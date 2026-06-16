import { useState, useEffect, useRef } from 'react'

interface Props {
  text: string
  speed?: number
  onComplete?: () => void
  className?: string
}

export function TypewriterText({ text, speed = 28, onComplete, className = '' }: Props) {
  const [displayed, setDisplayed] = useState('')
  const [cursor, setCursor] = useState(true)
  const indexRef = useRef(0)
  const completedRef = useRef(false)

  useEffect(() => {
    // Reset on text change
    setDisplayed('')
    indexRef.current = 0
    completedRef.current = false

    if (!text) return

    const interval = setInterval(() => {
      indexRef.current++
      if (indexRef.current > text.length) {
        clearInterval(interval)
        setDisplayed(text)
        completedRef.current = true
        onComplete?.()
        // Hide cursor after a beat
        setTimeout(() => setCursor(false), 400)
        return
      }
      setDisplayed(text.slice(0, indexRef.current))
    }, speed)

    return () => clearInterval(interval)
  }, [text])

  // Blink cursor while typing
  useEffect(() => {
    if (completedRef.current) return
    const blink = setInterval(() => {
      setCursor((c) => !c)
    }, 530)
    return () => clearInterval(blink)
  }, [text])

  return (
    <span className={`inline ${className}`}>
      {displayed}
      {cursor && (
        <span
          className="inline-block w-[2px] h-[1em] align-middle ml-0.5 animate-pulse"
          style={{ background: 'var(--highlight)' }}
        />
      )}
    </span>
  )
}
