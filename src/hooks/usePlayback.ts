import { useEffect, useState } from 'react'
import type { AlgorithmStep } from '../algorithms/types.ts'

export function usePlayback(steps: AlgorithmStep[]) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const lastIndex = Math.max(0, steps.length - 1)

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (index >= lastIndex) setPlaying(false)
      else {
        const next = index + 1
        setIndex(next)
        if (next >= lastIndex) setPlaying(false)
      }
    }, 850 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, index, lastIndex, speed])

  function reset() { setPlaying(false); setIndex(0) }
  function seek(next: number) { setPlaying(false); setIndex(Math.max(0, Math.min(lastIndex, next))) }
  function toggle() {
    if (index >= lastIndex) setIndex(0)
    setPlaying(value => !value)
  }

  return { index, playing, speed, setSpeed, reset, seek, toggle, step: steps[index], lastIndex }
}
