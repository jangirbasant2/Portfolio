import { memo, useEffect, useRef, useState } from 'react'
import { useTypingStore } from '../utils/typingStore'

function TypewriterText({
  text,
  active = true,
  speed = 18,
  eraseSpeed = 10,
  delay = 0,
  showCursor = true,
  className = '',
  as: Tag = 'span',
}) {
  const [displayedCount, setDisplayedCount] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const countRef = useRef(0)
  const streamActiveRef = useRef(false)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      const target = active ? text.length : 0
      if (countRef.current !== target) {
        countRef.current = target
        setDisplayedCount(target)
      }
      setIsAnimating((prev) => (prev ? false : prev))
      return
    }

    let timeoutId = null
    let intervalId = null

    const stopStream = () => {
      if (streamActiveRef.current) {
        streamActiveRef.current = false
        useTypingStore.stopStream()
      }
    }

    if (active) {
      if (countRef.current >= text.length) {
        setIsAnimating((prev) => (prev ? false : prev))
        return
      }

      timeoutId = window.setTimeout(() => {
        setIsAnimating(true)
        if (!streamActiveRef.current) {
          streamActiveRef.current = true
          useTypingStore.startStream()
        }

        intervalId = window.setInterval(() => {
          const nextIdx = countRef.current + 1
          countRef.current = nextIdx
          setDisplayedCount(nextIdx)

          if (nextIdx >= text.length) {
            window.clearInterval(intervalId)
            setIsAnimating(false)
            stopStream()
          }
        }, speed)
      }, delay)
    } else {
      // Deconstruct mode: rapidly erase text when scrolling back up
      if (countRef.current <= 0) {
        setIsAnimating((prev) => (prev ? false : prev))
        return
      }

      setIsAnimating((prev) => (prev ? prev : true))
      if (!streamActiveRef.current) {
        streamActiveRef.current = true
        useTypingStore.startStream()
      }

      intervalId = window.setInterval(() => {
        const stride = countRef.current > 40 ? 3 : 1
        const nextIdx = Math.max(0, countRef.current - stride)
        countRef.current = nextIdx
        setDisplayedCount(nextIdx)

        if (nextIdx <= 0) {
          window.clearInterval(intervalId)
          setIsAnimating(false)
          stopStream()
        }
      }, eraseSpeed)
    }

    return () => {
      if (timeoutId) window.clearTimeout(timeoutId)
      if (intervalId) window.clearInterval(intervalId)
      stopStream()
    }
  }, [active, text, speed, eraseSpeed, delay])

  const visibleText = text.slice(0, displayedCount)

  return (
    <Tag className={className}>
      {visibleText}
      {showCursor && isAnimating && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[0.9em] w-[0.52em] translate-y-[0.12em] animate-pulse bg-[#C6F432]"
        />
      )}
    </Tag>
  )
}

export default memo(TypewriterText)
