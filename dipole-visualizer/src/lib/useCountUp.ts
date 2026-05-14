import { useEffect, useRef, useState } from 'react'

type Options = {
  durationMs?: number
}

export function useCountUp(target: number, { durationMs = 450 }: Options = {}) {
  const [value, setValue] = useState(target)
  const rafRef = useRef<number | null>(null)
  const fromRef = useRef(target)
  const startRef = useRef<number | null>(null)

  useEffect(() => {
    const from = fromRef.current
    const to = target
    fromRef.current = to

    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    startRef.current = null

    const step = (t: number) => {
      if (startRef.current === null) startRef.current = t
      const elapsed = t - startRef.current
      const p = Math.min(1, elapsed / durationMs)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(from + (to - from) * eased)
      if (p < 1) rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [target, durationMs])

  return value
}

